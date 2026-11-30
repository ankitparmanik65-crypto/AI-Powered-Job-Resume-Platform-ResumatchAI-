const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a name"],
      trim: true,
      maxlength: [50, "Name cannot be more than 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Please add an email"],
      unique: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please add a valid email",
      ],
    },
    password: {
      type: String,
      required: [true, "Please add a password"],
      minlength: [4, "Password must be at least 4 characters"],
      select: false,
    },
    role: {
      type: String,
      enum: ["candidate", "recruiter"],
      default: "candidate",
    },
    // ============ PROFILE FIELDS ============
    phone: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      maxlength: [500, "Bio cannot be more than 500 characters"],
      default: "",
    },
    location: {
      type: String,
      default: "",
    },
    company: {
      type: String,
      default: "",
    },
    jobTitle: {
      type: String,
      default: "",
    },
    website: {
      type: String,
      default: "",
    },
    // ============ RESUME ============
    resume: {
      fileName: String,
      filePath: String,
      parsedData: Object,
      uploadDate: Date,
    },
    // ============ COVER LETTER HISTORY ============
    coverLetterHistory: [
      {
        jobId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Job",
        },
        jobTitle: String,
        company: String,
        coverLetter: Object,
        generatedAt: Date,
      },
    ],
    // ============ INTERVIEW HISTORY ============
    interviewHistory: [
      {
        jobTitle: String,
        experienceLevel: String,
        skills: [String],
        questions: Object,
        generatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    // ============ SKILLS & SAVED JOBS ============
    skills: [String],
    savedJobs: [
      {
        jobId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Job",
        },
        savedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

// Encrypt password using bcrypt
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);