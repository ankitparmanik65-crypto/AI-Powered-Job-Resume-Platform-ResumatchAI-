const Job = require('../models/Job');
const User = require('../models/User');

// @desc    Create a job
// @route   POST /api/jobs
// @access  Private (Recruiter only)
exports.createJob = async (req, res) => {
  try {
    // Check if user is a recruiter
    const user = await User.findById(req.user.id);
    if (user.role !== 'recruiter') {
      return res.status(403).json({
        success: false,
        message: 'Only recruiters can post jobs'
      });
    }

    // Add postedBy to request body
    req.body.postedBy = req.user.id;

    const job = await Job.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: job
    });
  } catch (error) {
    console.error('Create Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all jobs with advanced filters
// @route   GET /api/jobs
// @access  Public
exports.getJobs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      keyword,
      location,
      type,
      category,
      experienceLevel,
      minSalary,
      maxSalary,
      skills,
      sortBy = 'recent',
      isRemote
    } = req.query;

    // ============ BUILD QUERY ============
    const query = { isActive: true };

    // 1. Keyword search
    if (keyword && keyword.trim()) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { company: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { skills: { $in: [new RegExp(keyword, 'i')] } }
      ];
    }

    // 2. Location filter
    if (location && location.trim()) {
      query.location = { $regex: location, $options: 'i' };
    }

    // 3. Job type filter (multiple supported: "Full-time,Remote")
    if (type) {
      const types = type.split(',').map(t => t.trim());
      query.type = { $in: types };
    }

    // 4. Remote only
    if (isRemote === 'true') {
      query.$or = [
        ...(query.$or || []),
        { type: 'Remote' },
        { location: { $regex: 'remote', $options: 'i' } }
      ];
    }

    // 5. Category filter
    if (category && category.trim()) {
      query.category = category;
    }

    // 6. Experience Level filter (multiple)
    if (experienceLevel) {
      const levels = experienceLevel.split(',').map(l => l.trim());
      query.experienceLevel = { $in: levels };
    }

    // 7. Salary range filter
    if (minSalary || maxSalary) {
      const minSal = parseInt(minSalary) || 0;
      const maxSal = parseInt(maxSalary) || Number.MAX_SAFE_INTEGER;

      query['salary.min'] = { $gte: minSal };
      query['salary.max'] = { $lte: maxSal };
    }

    // 8. Skills filter (must have ALL skills)
    if (skills && skills.trim()) {
      const skillsArray = skills.split(',').map(s => s.trim()).filter(Boolean);
      if (skillsArray.length > 0) {
        query.skills = { $all: skillsArray.map(s => new RegExp(s, 'i')) };
      }
    }

    // ============ SORT OPTIONS ============
    let sortOption = { createdAt: -1 }; // default: recent

    switch (sortBy) {
      case 'salary-high':
        sortOption = { 'salary.max': -1 };
        break;
      case 'salary-low':
        sortOption = { 'salary.min': 1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'applications':
        sortOption = { applicationCount: -1 };
        break;
      case 'views':
        sortOption = { views: -1 };
        break;
      case 'recent':
      default:
        sortOption = { createdAt: -1 };
    }

    // ============ PAGINATION ============
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // ============ EXECUTE QUERY ============
    const jobs = await Job.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .populate('postedBy', 'name email company');

    const total = await Job.countDocuments(query);

    // ============ FILTER COUNTS (for UI) ============
    const counts = {
      all: await Job.countDocuments({ isActive: true }),
      remote: await Job.countDocuments({ isActive: true, type: 'Remote' }),
      fullTime: await Job.countDocuments({ isActive: true, type: 'Full-time' }),
      partTime: await Job.countDocuments({ isActive: true, type: 'Part-time' }),
      internship: await Job.countDocuments({ isActive: true, type: 'Internship' })
    };

    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs,
      counts,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Get Jobs Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Public
exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('postedBy', 'name email');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.status(200).json({
      success: true,
      data: job
    });
  } catch (error) {
    console.error('Get Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private
exports.updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user is the one who posted the job
    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this job'
      });
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Job updated successfully',
      data: job
    });
  } catch (error) {
    console.error('Update Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user is the one who posted the job
    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job'
      });
    }

    await job.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    console.error('Delete Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Search jobs
// @route   GET /api/jobs/search
// @access  Public
exports.searchJobs = async (req, res) => {
  try {
    const { q } = req.query;
    
    const query = { isActive: true };
    
    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { company: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ];
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs
    });
  } catch (error) {
    console.error('Search Jobs Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get recruiter's jobs
// @route   GET /api/jobs/recruiter/my-jobs
// @access  Private
exports.getRecruiterJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: jobs
    });
  } catch (error) {
    console.error('Get Recruiter Jobs Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};