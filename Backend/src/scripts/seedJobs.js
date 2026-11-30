const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Job = require('../models/Job');
const User = require('../models/User');
const jobsData = require('../data/jobsData.json');

// Load env
dotenv.config({ path: path.join(__dirname, '../../.env') });

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

const seedJobs = async () => {
  try {
    await connectDB();

    // 1. Find or create an admin recruiter user
    let adminRecruiter = await User.findOne({ email: 'admin@resumatch.ai' });

    if (!adminRecruiter) {
      console.log('🔨 Creating admin recruiter account...');
      adminRecruiter = await User.create({
        name: 'ResuMatch Admin',
        email: 'admin@resumatch.ai',
        password: 'admin123456',
        role: 'recruiter',
        company: 'ResuMatch AI',
        jobTitle: 'System Admin',
        bio: 'System administrator for ResuMatch AI platform'
      });
      console.log('✅ Admin recruiter created:', adminRecruiter.email);
    } else {
      console.log('✅ Using existing admin recruiter:', adminRecruiter.email);
    }

    // 2. Check existing seeded jobs
    const existingCount = await Job.countDocuments({
      postedBy: adminRecruiter._id
    });

    if (existingCount > 0) {
      console.log(`⚠️  Found ${existingCount} existing seeded jobs.`);
      console.log('Do you want to delete them and re-seed? (Run: npm run seed -- --reset)');
      
      const shouldReset = process.argv.includes('--reset');
      if (shouldReset) {
        await Job.deleteMany({ postedBy: adminRecruiter._id });
        console.log('🗑️  Existing seeded jobs deleted');
      } else {
        console.log('ℹ️  Keeping existing jobs. Exiting.');
        process.exit(0);
      }
    }

    // 3. Prepare jobs with postedBy
    const jobsToInsert = jobsData.map(job => ({
      ...job,
      postedBy: adminRecruiter._id,
      isActive: true,
      views: Math.floor(Math.random() * 500) + 50,
      applicationCount: 0
    }));

    // 4. Insert jobs
    console.log(`📥 Inserting ${jobsToInsert.length} jobs...`);
    const insertedJobs = await Job.insertMany(jobsToInsert);
    console.log(`✅ Successfully inserted ${insertedJobs.length} jobs!`);

    // 5. Summary by category
    const summary = {};
    insertedJobs.forEach(job => {
      summary[job.category] = (summary[job.category] || 0) + 1;
    });

    console.log('\n📊 Jobs by category:');
    Object.entries(summary).forEach(([cat, count]) => {
      console.log(`   ${cat}: ${count} jobs`);
    });

    console.log('\n🎉 Seeding completed successfully!');
    console.log('📧 Admin Email: lokesh@rahul.com');
    console.log('🔐 Admin Password: lokesh');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed Error:', error);
    process.exit(1);
  }
};

seedJobs();