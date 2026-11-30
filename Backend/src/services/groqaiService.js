const Groq = require('groq-sdk');

// ============ GROQ INITIALIZATION ============
let groqInstance = null;

function getGroq() {
  if (!groqInstance) {
    try {
      const apiKey = process.env.GROQ_API_KEY;
      console.log('🔑 Initializing Groq with key:', apiKey ? '✅ Present' : '❌ Missing');
      
      if (apiKey && apiKey.startsWith('gsk_')) {
        groqInstance = new Groq({ apiKey });
        console.log('✅ Groq initialized successfully');
      } else {
        console.warn('⚠️ GROQ_API_KEY is invalid or missing. AI features will use mock data.');
        groqInstance = null;
      }
    } catch (error) {
      console.error('❌ Failed to initialize Groq:', error.message);
      groqInstance = null;
    }
  }
  return groqInstance;
}

// ✅ GROQ MODEL (Single source of truth)
const GROQ_MODEL = 'openai/gpt-oss-20b';

// ============================================
// ✅ ROBUST JSON PARSER
// ============================================
function cleanAndParseJSON(text) {
  if (!text || typeof text !== 'string') {
    console.error('❌ Invalid input to JSON parser');
    return null;
  }

  // 1. Try direct parse first
  try {
    return JSON.parse(text);
  } catch (e) {
    // Continue to cleanup
  }

  try {
    let jsonStr = text;

    // 2. Remove markdown code blocks
    jsonStr = jsonStr.replace(/```json\s*/gi, '');
    jsonStr = jsonStr.replace(/```\s*/g, '');

    // 3. Find first { and last }
    const firstBrace = jsonStr.indexOf('{');
    const lastBrace = jsonStr.lastIndexOf('}');

    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
    }

    // 4. Fix common JSON issues
    jsonStr = jsonStr
      .replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ')  // Control chars
      .replace(/\r\n/g, ' ')
      .replace(/\n/g, ' ')
      .replace(/\t/g, ' ')
      .replace(/\s+/g, ' ')                              // Multiple spaces
      .replace(/,(\s*})/g, '$1')                         // Trailing commas in objects
      .replace(/,(\s*\])/g, '$1');                       // Trailing commas in arrays

    // 5. Try parse
    try {
      return JSON.parse(jsonStr);
    } catch (cleanErr) {
      console.error('❌ Clean parse failed:', cleanErr.message);
      console.error('📝 Problem area (chars 17750-18000):');
      console.error(jsonStr.substring(17750, 18000));
    }

    // 6. Try partial recovery
    const recovered = tryRecoverPartialJSON(jsonStr);
    if (recovered) {
      console.log('✅ Recovered partial JSON');
      return recovered;
    }

    // 7. Last resort: try matching again
    const match = jsonStr.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (finalErr) {
        console.error('❌ Final parse attempt failed:', finalErr.message);
      }
    }

    return null;
  } catch (error) {
    console.error('❌ JSON Parse Error:', error.message);
    return null;
  }
}

// ============================================
// ✅ PARTIAL JSON RECOVERY
// ============================================
function tryRecoverPartialJSON(text) {
  try {
    // Find where JSON starts
    const startIdx = text.indexOf('{');
    if (startIdx === -1) return null;

    let partial = text.substring(startIdx);

    // Count open/close braces and brackets
    let openBraces = 0, closeBraces = 0;
    let openBrackets = 0, closeBrackets = 0;
    let inString = false;
    let escapeNext = false;

    for (const char of partial) {
      if (escapeNext) {
        escapeNext = false;
        continue;
      }
      if (char === '\\') {
        escapeNext = true;
        continue;
      }
      if (char === '"') {
        inString = !inString;
        continue;
      }
      if (inString) continue;

      if (char === '{') openBraces++;
      if (char === '}') closeBraces++;
      if (char === '[') openBrackets++;
      if (char === ']') closeBrackets++;
    }

    // If we're in the middle of a string, close it
    if (inString) {
      partial += '"';
    }

    // Remove trailing comma
    partial = partial.replace(/,\s*$/, '');

    // Close unclosed brackets and braces
    partial += ']'.repeat(Math.max(0, openBrackets - closeBrackets));
    partial += '}'.repeat(Math.max(0, openBraces - closeBraces));

    try {
      return JSON.parse(partial);
    } catch (e) {
      console.error('❌ Partial recovery parse failed:', e.message);
      return null;
    }
  } catch (error) {
    console.error('Partial recovery failed:', error.message);
    return null;
  }
}

// ============================================
// 1. RESUME FEEDBACK
// ============================================
exports.generateResumeFeedback = async (resumeText, skills) => {
  const groq = getGroq();
  
  if (!groq) {
    console.log('⚠️ Groq not available. Returning mock feedback.');
    return getMockFeedback(skills);
  }

  try {
    console.log('🤖 Generating AI feedback for resume using Groq...');
    
    const prompt = `
You are an expert resume reviewer. Analyze the following resume and provide detailed feedback.

RESUME TEXT:
${resumeText.substring(0, 4000)}

EXTRACTED SKILLS:
${skills.join(', ')}

CRITICAL: You MUST respond with ONLY valid JSON. No other text, no markdown, no explanations.

Response format:
{
  "overallScore": 85,
  "strengths": ["strength1", "strength2", "strength3"],
  "weaknesses": ["weakness1", "weakness2", "weakness3"],
  "suggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "skillAnalysis": {
    "strongSkills": ["skill1", "skill2"],
    "missingSkills": ["skill3", "skill4"],
    "recommendedSkills": ["skill5", "skill6"]
  },
  "formatting": { "score": 75, "feedback": "Formatting feedback" },
  "content": { "score": 80, "feedback": "Content feedback" },
  "atsScore": 70,
  "summary": "Overall summary of the resume"
}

Start with { and end with }.
`;

    const response = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        { 
          role: 'system', 
          content: 'You are an expert resume reviewer. Respond ONLY with valid JSON. Start with { and end with }.' 
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.4,
      max_tokens: 2000
    });

    const feedbackText = response.choices[0]?.message?.content || '{}';
    console.log('✅ AI feedback received from Groq');
    console.log('📝 Response length:', feedbackText.length);
    
    let feedback = cleanAndParseJSON(feedbackText);
    
    if (feedback && feedback.overallScore !== undefined) {
      console.log('✅ AI feedback parsed successfully');
      return feedback;
    } else {
      console.warn('⚠️ Failed to parse JSON, using mock data');
      return getMockFeedback(skills);
    }
  } catch (error) {
    console.error('❌ Groq Error:', error);
    return getMockFeedback(skills);
  }
};

// ============================================
// 2. JOB MATCHING
// ============================================
exports.generateJobMatch = async (resumeText, jobDescription, jobSkills = []) => {
  const groq = getGroq();
  
  if (!groq) {
    console.log('⚠️ Groq not available. Returning mock job match.');
    return getMockJobMatch();
  }

  try {
    console.log('🤖 Generating job match analysis using Groq...');
    
    const prompt = `
Compare the resume with the job description and provide matching analysis.

RESUME TEXT:
${resumeText.substring(0, 3000)}

JOB DESCRIPTION:
${jobDescription.substring(0, 2000)}

JOB SKILLS:
${jobSkills.join(', ') || 'Not specified'}

CRITICAL: Respond with ONLY valid JSON.

Response format:
{
  "matchScore": 75,
  "matchingSkills": ["skill1", "skill2"],
  "missingSkills": ["skill3", "skill4"],
  "partialSkills": ["skill5", "skill6"],
  "strengths": ["strength1", "strength2"],
  "gaps": ["gap1", "gap2"],
  "recommendations": ["rec1", "rec2"],
  "overallAssessment": "Overall assessment text",
  "categoryScores": {
    "skills": 80,
    "experience": 70,
    "education": 75,
    "overall": 75
  }
}

Start with { and end with }.
`;

    const response = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        { 
          role: 'system', 
          content: 'You are an expert job matching analyst. Respond ONLY with valid JSON.' 
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.4,
      max_tokens: 2000
    });

    const matchText = response.choices[0]?.message?.content || '{}';
    console.log('✅ Job match received from Groq');
    
    let match = cleanAndParseJSON(matchText);
    
    if (match && match.matchScore !== undefined) {
      return match;
    } else {
      console.warn('⚠️ Failed to parse, using mock data');
      return getMockJobMatch();
    }
  } catch (error) {
    console.error('❌ Groq Job Match Error:', error);
    return getMockJobMatch();
  }
};

// ============================================
// 3. LEARNING RECOMMENDATIONS
// ============================================
exports.generateLearningRecommendations = async (skills, careerGoals) => {
  const groq = getGroq();
  
  if (!groq) {
    console.log('⚠️ Groq not available. Returning mock learning recommendations.');
    return getMockLearning();
  }

  try {
    console.log('🤖 Generating learning recommendations using Groq...');
    
    const prompt = `
Based on the following skills and career goals, provide learning recommendations.

Current Skills: ${skills.join(', ')}
Career Goals: ${careerGoals || 'Full Stack Developer'}

CRITICAL: Respond with ONLY valid JSON.

Response format:
{
  "recommendedCourses": [
    { "name": "Course name", "platform": "Platform name", "reason": "Why this course" }
  ],
  "recommendedSkills": ["skill1", "skill2"],
  "learningPath": ["step1", "step2", "step3"],
  "resources": ["resource1", "resource2"],
  "estimatedTime": "Time estimate"
}

Start with { and end with }.
`;

    const response = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        { 
          role: 'system', 
          content: 'You are an expert career advisor. Respond ONLY with valid JSON.' 
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.4,
      max_tokens: 2000
    });

    const recommendationsText = response.choices[0]?.message?.content || '{}';
    console.log('✅ Learning recommendations received from Groq');
    
    let recommendations = cleanAndParseJSON(recommendationsText);
    
    if (recommendations && recommendations.recommendedCourses) {
      return recommendations;
    } else {
      console.warn('⚠️ Failed to parse, using mock data');
      return getMockLearning();
    }
  } catch (error) {
    console.error('❌ Groq Learning Error:', error);
    return getMockLearning();
  }
};

// ============================================
// 4. INTERVIEW QUESTIONS (✅ MAIN FIX)
// ============================================
exports.generateInterviewQuestions = async (jobTitle, skills, experienceLevel = 'Mid Level') => {
  const groq = getGroq();
  
  if (!groq) {
    console.log('⚠️ Groq not available. Returning mock interview questions.');
    return getMockInterviewQuestions(jobTitle, skills);
  }

  try {
    console.log(`🤖 Generating interview questions for: ${jobTitle}`);
    
    const prompt = `
You are an expert technical interviewer. Generate interview questions for the position.

JOB TITLE: ${jobTitle}
EXPERIENCE LEVEL: ${experienceLevel}
KEY SKILLS: ${skills.slice(0, 8).join(', ')}

Generate in this JSON format:
{
  "jobTitle": "${jobTitle}",
  "experienceLevel": "${experienceLevel}",
  "totalQuestions": 12,
  "categories": [
    {
      "name": "Technical - Core Skills",
      "icon": "💻",
      "questions": [
        {
          "question": "Question here?",
          "difficulty": "Easy",
          "sampleAnswer": "Brief 2-3 sentence answer.",
          "keyPoints": ["point 1", "point 2", "point 3"]
        }
      ]
    },
    {
      "name": "System Design",
      "icon": "🏗️",
      "questions": [
        {
          "question": "Question here?",
          "difficulty": "Hard",
          "sampleAnswer": "Brief 2-3 sentence answer.",
          "keyPoints": ["point 1", "point 2", "point 3"]
        }
      ]
    },
    {
      "name": "Problem Solving",
      "icon": "🧩",
      "questions": [
        {
          "question": "Question here?",
          "difficulty": "Medium",
          "sampleAnswer": "Brief 2-3 sentence answer.",
          "keyPoints": ["point 1", "point 2", "point 3"]
        }
      ]
    },
    {
      "name": "Behavioral",
      "icon": "🤝",
      "questions": [
        {
          "question": "Question here?",
          "difficulty": "Medium",
          "sampleAnswer": "Brief 2-3 sentence answer.",
          "keyPoints": ["point 1", "point 2", "point 3"]
        }
      ]
    }
  ],
  "tips": ["Tip 1", "Tip 2", "Tip 3"],
  "preparationTime": "2-3 weeks"
}

STRICT RULES:
1. EXACTLY 12 questions total (3 per category, 4 categories)
2. Keep sampleAnswer SHORT - max 2 sentences
3. Each question has 3-4 keyPoints
4. Difficulty: only "Easy", "Medium", or "Hard"
5. Return ONLY raw JSON - no markdown, no code blocks, no extra text
6. Ensure valid JSON with all brackets closed
7. Start with { and end with }

Output the complete JSON now:
`;

    const response = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        { 
          role: 'system', 
          content: 'You are an expert technical interviewer. Output ONLY valid JSON. No markdown, no explanations. Complete JSON with all brackets closed. Start with { and end with }.' 
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.4,
      max_tokens: 8000,
      response_format: { type: 'json_object' }  // ✅ Force JSON mode
    });

    const resultText = response.choices[0]?.message?.content || '{}';
    console.log('✅ Interview questions received from Groq');
    console.log('📝 Response length:', resultText.length);
    
    let result = cleanAndParseJSON(resultText);
    
    if (result && result.categories && result.categories.length > 0) {
      console.log(`✅ Parsed ${result.categories.length} categories`);
      return result;
    } else {
      console.warn('⚠️ Failed to parse, using mock data');
      return getMockInterviewQuestions(jobTitle, skills);
    }
  } catch (error) {
    console.error('❌ Interview Questions Error:', error);
    return getMockInterviewQuestions(jobTitle, skills);
  }
};

// ============================================
// 5. COVER LETTER GENERATOR
// ============================================
exports.generateCoverLetter = async (userData, jobData, options = {}) => {
  const groq = getGroq();
  
  if (!groq) {
    console.log('⚠️ Groq not available. Returning mock cover letter.');
    return getMockCoverLetter(userData, jobData);
  }

  try {
    console.log(`✍️ Generating cover letter for: ${jobData.title} at ${jobData.company}`);
    
    const { tone = 'Professional', length = 'Medium' } = options;
    
    const prompt = `
Write a professional cover letter.

CANDIDATE:
Name: ${userData.name}
Email: ${userData.email || 'N/A'}
Skills: ${userData.skills?.slice(0, 15).join(', ') || 'N/A'}
Experience: ${userData.resume?.parsedData?.experience?.slice(0, 3).join(' | ') || 'N/A'}
Education: ${userData.resume?.parsedData?.education?.slice(0, 2).join(' | ') || 'N/A'}

JOB:
Title: ${jobData.title}
Company: ${jobData.company}
Location: ${jobData.location}
Required Skills: ${jobData.skills?.slice(0, 10).join(', ') || 'N/A'}
Description: ${jobData.description?.substring(0, 800) || 'N/A'}

INSTRUCTIONS:
- Tone: ${tone}
- Length: ${length} (Short = 150-200 words, Medium = 250-350 words, Long = 400-500 words)
- Make it SPECIFIC to ${jobData.title} at ${jobData.company}
- Include specific numbers/metrics
- NO placeholders like [Your Name]

Respond with ONLY valid JSON:
{
  "subject": "Application for ${jobData.title} position",
  "greeting": "Dear Hiring Manager,",
  "body": "Full cover letter text with \\n\\n between paragraphs",
  "closing": "Best regards,\\n${userData.name}",
  "wordCount": 300,
  "tone": "${tone}",
  "highlights": ["Key point 1", "Key point 2", "Key point 3"]
}

Start with { and end with }.
`;

    const response = await groq.chat.completions.create({
      model: GROQ_MODEL,
      messages: [
        { 
          role: 'system', 
          content: 'You are an expert professional cover letter writer. Respond ONLY with valid JSON. Start with { and end with }.' 
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 4000,
      response_format: { type: 'json_object' }  // ✅ Force JSON mode
    });

    const resultText = response.choices[0]?.message?.content || '{}';
    console.log('✅ Cover letter received from Groq');
    
    let result = cleanAndParseJSON(resultText);
    
    if (result && result.body) {
      return result;
    } else {
      console.warn('⚠️ Failed to parse, using mock');
      return getMockCoverLetter(userData, jobData);
    }
  } catch (error) {
    console.error('❌ Cover Letter Error:', error);
    return getMockCoverLetter(userData, jobData);
  }
};

// ============================================
// MOCK FUNCTIONS (Fallback)
// ============================================

function getMockFeedback(skills) {
  const mockSkills = skills.length > 0 ? skills : ['JavaScript', 'React', 'Node.js'];
  const strongSkills = mockSkills.slice(0, Math.min(3, mockSkills.length));
  
  return {
    overallScore: 72,
    strengths: ['Strong technical skills', 'Good communication', 'Relevant experience'],
    weaknesses: ['Lack of quantifiable achievements', 'Could improve summary section', 'Missing some keywords'],
    suggestions: ['Add numbers to achievements', 'Rewrite summary', 'Add more keywords'],
    skillAnalysis: {
      strongSkills,
      missingSkills: ['AWS', 'Docker', 'Kubernetes'],
      recommendedSkills: ['TypeScript', 'GraphQL', 'PostgreSQL']
    },
    formatting: { score: 65, feedback: 'Good formatting, could be more professional' },
    content: { score: 75, feedback: 'Good content, add more specific achievements' },
    atsScore: 68,
    summary: 'Good resume with strong technical skills.'
  };
}

function getMockJobMatch() {
  return {
    matchScore: 65,
    matchingSkills: ['JavaScript', 'React', 'Node.js'],
    missingSkills: ['AWS', 'Docker', 'Kubernetes'],
    partialSkills: ['MongoDB', 'Express'],
    strengths: ['Strong technical skills', 'Good experience'],
    gaps: ['Missing cloud experience', 'No DevOps knowledge'],
    recommendations: ['Learn AWS', 'Get Docker certified', 'Build cloud projects'],
    overallAssessment: 'Good candidate with potential.',
    categoryScores: { skills: 80, experience: 70, education: 75, overall: 75 }
  };
}

function getMockLearning() {
  return {
    recommendedCourses: [
      { name: 'React Complete Guide', platform: 'Udemy', reason: 'Essential for frontend' },
      { name: 'Node.js Bootcamp', platform: 'Coursera', reason: 'Backend skills' }
    ],
    recommendedSkills: ['TypeScript', 'GraphQL'],
    learningPath: ['Learn TypeScript', 'Build projects', 'Apply for jobs'],
    resources: ['Documentation', 'YouTube tutorials'],
    estimatedTime: '3-6 months'
  };
}

function getMockInterviewQuestions(jobTitle, skills) {
  const primarySkill = skills[0] || 'Programming';
  
  return {
    jobTitle,
    experienceLevel: 'Mid Level',
    totalQuestions: 12,
    categories: [
      {
        name: 'Technical - Core Skills',
        icon: '💻',
        questions: [
          {
            question: `Can you explain your experience with ${primarySkill}?`,
            difficulty: 'Medium',
            sampleAnswer: `I have hands-on experience with ${primarySkill} building scalable applications.`,
            keyPoints: ['Production experience', 'Scale of projects', 'Technical depth']
          },
          {
            question: `How do you optimize performance in ${primarySkill}?`,
            difficulty: 'Hard',
            sampleAnswer: `Performance optimization involves profiling, caching, and code splitting.`,
            keyPoints: ['Profiling tools', 'Caching strategies', 'Measurable results']
          },
          {
            question: `What are common pitfalls in ${primarySkill}?`,
            difficulty: 'Medium',
            sampleAnswer: `Common pitfalls include memory leaks, improper error handling, and lack of testing.`,
            keyPoints: ['Memory management', 'Error handling', 'Testing practices']
          }
        ]
      },
      {
        name: 'System Design',
        icon: '🏗️',
        questions: [
          {
            question: `How would you design a scalable system for ${jobTitle}?`,
            difficulty: 'Hard',
            sampleAnswer: `I'd start with requirements, then design layered architecture with proper trade-offs.`,
            keyPoints: ['Requirement analysis', 'Layered design', 'Scalability']
          },
          {
            question: `How do you handle database scaling?`,
            difficulty: 'Hard',
            sampleAnswer: `Database scaling uses indexing, replication, sharding, and caching.`,
            keyPoints: ['Indexing', 'Replication', 'Sharding']
          },
          {
            question: `Explain microservices architecture trade-offs.`,
            difficulty: 'Medium',
            sampleAnswer: `Microservices offer scalability but increase complexity and operational overhead.`,
            keyPoints: ['Scalability', 'Complexity', 'Trade-offs']
          }
        ]
      },
      {
        name: 'Problem Solving',
        icon: '🧩',
        questions: [
          {
            question: `Describe a challenging bug you fixed.`,
            difficulty: 'Medium',
            sampleAnswer: `I once debugged a memory leak using Chrome DevTools. Steps: reproduce, isolate, fix, verify.`,
            keyPoints: ['Debugging approach', 'Root cause', 'Prevention']
          },
          {
            question: `How do you approach learning new tech?`,
            difficulty: 'Easy',
            sampleAnswer: `I use documentation, hands-on projects, and community resources.`,
            keyPoints: ['Self-learning', 'Resources', 'Practical']
          },
          {
            question: `Walk me through your problem-solving process.`,
            difficulty: 'Medium',
            sampleAnswer: `Understand, break down, research, implement, test, iterate.`,
            keyPoints: ['Structured thinking', 'Research', 'Iteration']
          }
        ]
      },
      {
        name: 'Behavioral',
        icon: '🤝',
        questions: [
          {
            question: 'Tell me about a time you disagreed with a teammate.',
            difficulty: 'Medium',
            sampleAnswer: `Using STAR method: I focused on data, communicated calmly, and reached consensus.`,
            keyPoints: ['Conflict resolution', 'Communication', 'Outcome']
          },
          {
            question: 'How do you handle tight deadlines?',
            difficulty: 'Medium',
            sampleAnswer: `I prioritize by impact, communicate proactively, and break work into chunks.`,
            keyPoints: ['Time management', 'Prioritization', 'Communication']
          },
          {
            question: 'Describe a time you mentored someone.',
            difficulty: 'Easy',
            sampleAnswer: `I've mentored 3 juniors using pair programming and code reviews.`,
            keyPoints: ['Leadership', 'Patience', 'Knowledge transfer']
          }
        ]
      }
    ],
    tips: [
      `Focus on showcasing real projects using ${primarySkill}`,
      `Practice the STAR method for behavioral questions`,
      `Research the company's tech stack and recent news`,
      `Prepare 2-3 questions to ask the interviewer`
    ],
    preparationTime: '2-3 weeks recommended'
  };
}

function getMockCoverLetter(userData, jobData) {
  const name = userData?.name || 'Candidate';
  const skills = userData?.skills?.slice(0, 3) || ['relevant skills'];
  
  return {
    subject: `Application for ${jobData.title} position`,
    greeting: 'Dear Hiring Manager,',
    body: `I am writing to express my strong interest in the ${jobData.title} position at ${jobData.company}. With my background in ${skills.join(', ')}, I am confident that I would be a valuable addition to your team.

In my previous experience, I have developed strong expertise in ${skills.join(', ')}. I have successfully delivered projects that demonstrate my technical capabilities.

I am particularly excited about ${jobData.company}'s work and the opportunity to contribute to your team.

Thank you for considering my application.

Best regards,
${name}`,
    closing: `Best regards,\n${name}`,
    wordCount: 150,
    tone: 'Professional',
    highlights: [
      `Matches ${skills.length} required skills`,
      `Strong enthusiasm for ${jobData.company}`,
      'Clear value proposition'
    ]
  };
}