const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Job = require('../models/Job'); // ✅ Path updated (src/scripts se src/models)

// Load env (2 levels up)
dotenv.config({ path: path.join(__dirname, '../../.env') }); // ✅ 2 levels up

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Error:', error.message);
    process.exit(1);
  }
};

const removeDuplicates = async () => {
  try {
    await connectDB();

    console.log('\n🔍 Finding duplicate jobs...\n');

    // Find duplicates based on title + company
    const duplicates = await Job.aggregate([
      {
        $group: {
          _id: { title: "$title", company: "$company" },
          count: { $sum: 1 },
          jobs: { 
            $push: { 
              id: "$_id", 
              createdAt: "$createdAt",
              title: "$title",
              company: "$company"
            } 
          }
        }
      },
      {
        $match: { count: { $gt: 1 } }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    if (duplicates.length === 0) {
      console.log('✅ No duplicates found!');
      process.exit(0);
    }

    console.log(`⚠️  Found ${duplicates.length} duplicate groups:\n`);

    let totalDeleted = 0;

    for (const group of duplicates) {
      const { title, company } = group._id;
      console.log(`📌 "${title}" at ${company} — ${group.count} copies`);

      // Sort jobs by createdAt (oldest first)
      const sortedJobs = group.jobs.sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );

      // Keep the FIRST (oldest) one, delete the rest
      const jobsToDelete = sortedJobs.slice(1).map(j => j.id);

      console.log(`   ✅ Keeping: ${sortedJobs[0].id}`);
      console.log(`   🗑️  Deleting: ${jobsToDelete.length} copies\n`);

      // Delete duplicates
      const result = await Job.deleteMany({ _id: { $in: jobsToDelete } });
      totalDeleted += result.deletedCount;
    }

    console.log('═══════════════════════════════════════');
    console.log(`🎉 Total deleted: ${totalDeleted} duplicate jobs`);
    console.log('═══════════════════════════════════════\n');

    // Count remaining jobs
    const remainingCount = await Job.countDocuments();
    console.log(`📊 Remaining jobs in database: ${remainingCount}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

removeDuplicates();