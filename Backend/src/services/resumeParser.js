const fs = require('fs');
const path = require('path');

// Import pdf-parse correctly
let pdfParse;
try {
  pdfParse = require('pdf-parse');
  console.log('✅ pdf-parse loaded successfully');
} catch (error) {
  console.error('❌ Failed to load pdf-parse:', error);
  pdfParse = null;
}

// Parse PDF resume
exports.parseResume = async (filePath) => {
  try {
    console.log('📄 Parsing resume:', filePath);
    
    if (!pdfParse) {
      throw new Error('pdf-parse library not loaded');
    }
    
    // Read PDF file
    const dataBuffer = fs.readFileSync(filePath);
    
    // Parse PDF
    const pdfData = await pdfParse(dataBuffer);
    
    console.log('✅ PDF parsed successfully');
    console.log('   - Pages:', pdfData.numpages);
    console.log('   - Text length:', pdfData.text.length);
    
    // Extract information
    const parsedData = {
      fullText: pdfData.text,
      pageCount: pdfData.numpages,
      info: pdfData.info || {},
      metadata: pdfData.metadata || {},
      extractedData: {
        text: pdfData.text.substring(0, 1000),
        wordCount: pdfData.text.split(/\s+/).length,
        lineCount: pdfData.text.split('\n').length
      }
    };
    
    return parsedData;
  } catch (error) {
    console.error('❌ PDF Parse Error:', error);
    throw new Error(`Failed to parse resume: ${error.message}`);
  }
};

// Extract skills from text
exports.extractSkills = (text) => {
  const commonSkills = [
    'JavaScript', 'Python', 'Java', 'C++', 'React', 'Node.js', 'Express',
    'MongoDB', 'SQL', 'PostgreSQL', 'MySQL', 'HTML', 'CSS', 'Tailwind',
    'Bootstrap', 'Git', 'GitHub', 'Docker', 'Kubernetes', 'AWS', 'Azure',
    'Machine Learning', 'AI', 'Data Science', 'Deep Learning', 'NLP',
    'Computer Vision', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'Pandas',
    'NumPy', 'Matplotlib', 'Seaborn', 'Tableau', 'Power BI', 'Excel',
    'Project Management', 'Agile', 'Scrum', 'JIRA', 'Confluence',
    'Communication', 'Leadership', 'Teamwork', 'Problem Solving',
    'PHP', 'Laravel', 'Vue.js', 'Angular', 'TypeScript', 'Redux',
    'REST API', 'GraphQL', 'Webpack', 'Babel', 'ES6', 'jQuery',
    'Bootstrap', 'Material UI', 'Chakra UI', 'Figma', 'Adobe XD'
  ];
  
  const foundSkills = [];
  const textLower = text.toLowerCase();
  
  for (const skill of commonSkills) {
    if (textLower.includes(skill.toLowerCase())) {
      foundSkills.push(skill);
    }
  }
  
  return foundSkills;
};

// Extract email from text
exports.extractEmail = (text) => {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const match = text.match(emailRegex);
  return match ? match[0] : null;
};

// Extract phone number from text
exports.extractPhone = (text) => {
  const phoneRegex = /(\+\d{1,3}[-.]?)?\(?\d{3}\)?[-.]?\d{3}[-.]?\d{4}/;
  const match = text.match(phoneRegex);
  return match ? match[0] : null;
};

// Extract name from text (basic)
exports.extractName = (text) => {
  const lines = text.split('\n').filter(line => line.trim().length > 0);
  if (lines.length > 0) {
    const firstLine = lines[0].trim();
    if (firstLine.length < 50 && !firstLine.includes('@') && !firstLine.includes('http')) {
      return firstLine;
    }
  }
  return null;
};

// Extract education from text
exports.extractEducation = (text) => {
  const educationKeywords = ['B.S', 'M.S', 'Ph.D', 'Bachelor', 'Master', 'Degree', 'University', 'College', 'School', 'B.Tech', 'M.Tech', 'MBA', 'BCA', 'MCA'];
  const lines = text.split('\n');
  const education = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const keyword of educationKeywords) {
      if (line.includes(keyword)) {
        education.push(line.trim());
        break;
      }
    }
  }
  
  return education;
};

// Extract experience (basic)
exports.extractExperience = (text) => {
  const experienceKeywords = ['Experience', 'Work', 'Job', 'Position', 'Role', 'Company', 'Intern', 'Employee'];
  const lines = text.split('\n');
  const experience = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const keyword of experienceKeywords) {
      if (line.includes(keyword)) {
        experience.push(line.trim());
        break;
      }
    }
  }
  
  return experience;
};

// Complete resume parsing with all extractions
exports.parseResumeFull = async (filePath) => {
  try {
    // Parse PDF
    const parsedData = await exports.parseResume(filePath);
    const text = parsedData.fullText;
    
    // Extract all information
    const skills = exports.extractSkills(text);
    const email = exports.extractEmail(text);
    const phone = exports.extractPhone(text);
    const name = exports.extractName(text);
    const education = exports.extractEducation(text);
    const experience = exports.extractExperience(text);
    
    const fullParsedData = {
      ...parsedData,
      extractedData: {
        ...parsedData.extractedData,
        name,
        email,
        phone,
        skills,
        education,
        experience,
        skillCount: skills.length
      }
    };
    
    console.log('✅ Full parsing completed');
    console.log('   - Skills found:', skills.length);
    console.log('   - Email:', email);
    console.log('   - Phone:', phone);
    console.log('   - Education entries:', education.length);
    console.log('   - Experience entries:', experience.length);
    
    return fullParsedData;
  } catch (error) {
    console.error('❌ Full Parse Error:', error);
    throw error;
  }
};