-- ========================================================
-- JobSphere Seed Data Script (MySQL / MariaDB)
-- Password for Admin: JobSphere#Admin2026!
-- Password for Employers: TechCorp#Hiring2026!
-- Password for Job Seekers: JobSeeker#Talent2026!
-- ========================================================

USE `jobsphere`;

-- Clear existing data
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE `notifications`;
TRUNCATE TABLE `saved_jobs`;
TRUNCATE TABLE `applications`;
TRUNCATE TABLE `jobs`;
TRUNCATE TABLE `employer_profiles`;
TRUNCATE TABLE `job_seeker_profiles`;
TRUNCATE TABLE `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users (Admin, Employers, Job Seekers)
INSERT INTO `users` (`id`, `email`, `password_hash`, `role`, `first_name`, `last_name`, `phone`, `is_active`) VALUES
(1, 'admin@jobsphere.com', 'scrypt:32768:8:1$0JHtt5WwbVOdO1zb$2f93150cefc474a3eb87c8d52db48ae0ced127704274f2b70f1203f0888121d5fb9d48a0d7f12ae7bf82572b4e040afdcd22f22f4742ae8b44974e238527ec74', 'admin', 'Rohit', 'Shah', '+91 98200 12345', TRUE),
(2, 'employer@techcorp.com', 'scrypt:32768:8:1$2olZ27xr1wD59dWp$58419017dbc4ed357a5645a629e09e2d33aaeea358380d2678cc0db4b28743b738a723e445a7b4746236fe834747e43b4d42e2cbe60a3fe11964141607dfeaf2', 'employer', 'Sarah', 'Khan', '+91 98111 22334', TRUE),
(3, 'hiring@innovatelabs.io', 'scrypt:32768:8:1$2olZ27xr1wD59dWp$58419017dbc4ed357a5645a629e09e2d33aaeea358380d2678cc0db4b28743b738a723e445a7b4746236fe834747e43b4d42e2cbe60a3fe11964141607dfeaf2', 'employer', 'Marcus', 'Sterling', '+1-555-0182', TRUE),
(4, 'careers@apexfintech.com', 'scrypt:32768:8:1$2olZ27xr1wD59dWp$58419017dbc4ed357a5645a629e09e2d33aaeea358380d2678cc0db4b28743b738a723e445a7b4746236fe834747e43b4d42e2cbe60a3fe11964141607dfeaf2', 'employer', 'Elena', 'Rostova', '+1-555-0133', TRUE),
(5, 'shruti.rajput@example.com', 'scrypt:32768:8:1$YVT31cBFvvt0b61v$36212888fe9c68ea3b8d9559e320c8379baa6f2dd338a19e702ba969f985917f0e55fbea79451332e16f2e63d3a395d714e57e8f2b64b196219988edb702044a', 'job_seeker', 'Shruti', 'Rajput', '+91 98765 43210', TRUE),
(6, 'sarah.connor@example.com', 'scrypt:32768:8:1$YVT31cBFvvt0b61v$36212888fe9c68ea3b8d9559e320c8379baa6f2dd338a19e702ba969f985917f0e55fbea79451332e16f2e63d3a395d714e57e8f2b64b196219988edb702044a', 'job_seeker', 'Sarah', 'Connor', '+1-555-0102', TRUE),
(7, 'david.kim@example.com', 'scrypt:32768:8:1$YVT31cBFvvt0b61v$36212888fe9c68ea3b8d9559e320c8379baa6f2dd338a19e702ba969f985917f0e55fbea79451332e16f2e63d3a395d714e57e8f2b64b196219988edb702044a', 'job_seeker', 'David', 'Kim', '+1-555-0103', TRUE);

-- 2. Employer Profiles
INSERT INTO `employer_profiles` (`id`, `user_id`, `company_name`, `company_website`, `company_description`, `company_logo`, `industry`, `company_size`, `location`, `founded_year`) VALUES
(1, 2, 'TechCorp Global', 'https://techcorpglobal.example.com', 'TechCorp Global is a premier enterprise cloud and distributed systems engineering partner driving digital transformation worldwide.', '', 'Technology & Software', '500-1000 employees', 'Bengaluru, Karnataka', 2012),
(2, 3, 'InnovateLabs AI', 'https://innovatelabs.example.com', 'InnovateLabs creates generative intelligence workflows and human-centered design tooling for next-generation developer platforms.', '', 'Artificial Intelligence', '50-200 employees', 'New York, NY', 2020),
(3, 4, 'Apex FinTech Solutions', 'https://apexfintech.example.com', 'Apex FinTech provides high-throughput ultra-low-latency financial ledger and algorithmic risk analysis infrastructure.', '', 'Financial Services', '200-500 employees', 'Chicago, IL', 2016);

-- 3. Job Seeker Profiles
INSERT INTO `job_seeker_profiles` (`id`, `user_id`, `headline`, `bio`, `location`, `skills`, `experience_years`, `education`, `resume_url`, `resume_filename`, `portfolio_url`, `github_url`, `linkedin_url`) VALUES
(1, 5, 'Senior Full-Stack Engineer | React, Node & Python', 'Results-driven software engineer with 5+ years specializing in building scalable web applications, REST/GraphQL APIs, and cloud deployments.', 'Bengaluru, Karnataka', 'React.js, Python, Flask, Node.js, MySQL, PostgreSQL, Docker, AWS, TypeScript', 5, 'B.Tech in Computer Science - IIT Bombay', '', 'Shruti_Rajput_Resume.pdf', 'https://shrutirajput.dev', 'https://github.com/shrutirajput', 'https://linkedin.com/in/shrutirajput'),
(2, 6, 'Lead Product & UI/UX Designer', 'Passionate product designer with an eye for minimalist, accessible, and high-conversion design systems in modern web and mobile apps.', 'Seattle, WA', 'Figma, UI/UX, Design Systems, User Research, Wireframing, Prototyping, CSS3, HTML5', 4, 'B.A. in Graphic Design - University of Washington', '', 'Sarah_Connor_Design_Resume.pdf', 'https://sarahconnor.design', 'https://github.com/sarahdesign', 'https://linkedin.com/in/sarahconnor'),
(3, 7, 'Machine Learning Engineer & Data Scientist', 'Applied ML researcher focused on deep learning, NLP, automated feature pipelines, and scalable model serving using Python and PyTorch.', 'Boston, MA', 'Python, PyTorch, TensorFlow, Scikit-Learn, SQL, Flask, FastAPIs, Pandas, NumPy, MLOps', 3, 'M.S. in Data Science - Northeastern University', '', 'David_Kim_ML_Resume.pdf', 'https://davidkim.ai', 'https://github.com/davidkim-ml', 'https://linkedin.com/in/davidkim-ml');

-- 4. Jobs
INSERT INTO `jobs` (`id`, `employer_id`, `title`, `category`, `job_type`, `experience_level`, `location`, `is_remote`, `salary_min`, `salary_max`, `salary_currency`, `description`, `responsibilities`, `requirements`, `benefits`, `application_deadline`, `status`, `is_approved`, `is_featured`) VALUES
(1, 2, 'Senior Full-Stack React & Python Engineer', 'Software Engineering', 'Full-time', 'Senior', 'San Francisco, CA', TRUE, 130000.00, 165000.00, 'USD',
'We are looking for a Senior Full-Stack Engineer to architect and build mission-critical enterprise applications at scale. You will work across modern React frontends and Python microservices with high performance demands.',
'• Architect, develop and maintain scalable web features.\n• Collaborate with product managers, UX designers, and backend teams.\n• Write clean, testable, and well-documented modular code.\n• Mentor junior team members and participate in code reviews.',
'• 5+ years of software development experience.\n• Proficiency with React.js, modern JavaScript, and CSS.\n• Strong experience building REST APIs with Python (Flask or FastAPI).\n• In-depth understanding of relational databases (MySQL/PostgreSQL).\n• Familiarity with Git, Docker, and CI/CD pipelines.',
'• Comprehensive health, dental, and vision insurance\n• 401(k) matching up to 5%\n• Flexible remote work policy with home office stipend\n• Annual learning and wellness budget',
'2026-12-31', 'active', TRUE, TRUE),

(2, 2, 'DevOps & Cloud Infrastructure Architect', 'DevOps & Cloud', 'Full-time', 'Senior', 'San Francisco, CA', FALSE, 140000.00, 175000.00, 'USD',
'Lead TechCorp Global cloud migration, automation pipelines, Kubernetes clustering, and site reliability initiatives.',
'• Design resilient and secure multi-region AWS infrastructure.\n• Build and optimize automated CI/CD deployment pipelines.\n• Monitor system metrics, uptime, and incident remediation.',
'• 4+ years of AWS and Terraform experience.\n• Production expertise with Kubernetes and Docker.\n• Strong background in Linux systems administration and scripting.',
'• Competitive equity package\n• Unlimited PTO\n• Top-tier health insurance\n• Modern equipment budget',
'2026-11-30', 'active', TRUE, FALSE),

(3, 3, 'Senior UI/UX Product Designer', 'Design & Creative', 'Full-time', 'Mid', 'New York, NY', TRUE, 105000.00, 135000.00, 'USD',
'Join InnovateLabs AI to design elegant human interfaces for complex generative AI workflows. We value clarity, empathy, and impeccable visual craft.',
'• Create intuitive user journeys, wireframes, high-fidelity prototypes, and design specs.\n• Conduct usability testing and iterate based on quantitative/qualitative feedback.\n• Maintain and expand the company design system across web and mobile platforms.',
'• 3+ years in digital product design for web applications.\n• Mastery of Figma, auto-layout, components, and interactive prototypes.\n• Portfolio showcasing strong UX thinking and refined visual aesthetic.\n• Solid understanding of HTML/CSS layout constraints.',
'• Fully remote work flexibility\n• Medical, dental, and vision coverage\n• Generous parental leave\n• Yearly conference budget',
'2026-12-15', 'active', TRUE, TRUE),

(4, 3, 'Applied Machine Learning Researcher', 'Data Science & AI', 'Full-time', 'Mid', 'New York, NY', TRUE, 125000.00, 160000.00, 'USD',
'Drive experimentation, model fine-tuning, and production deployment of transformer and diffusion architectures.',
'• Train, evaluate, and benchmark domain-adapted language models.\n• Optimize inference latency using ONNX, TensorRT, and quantized runtimes.\n• Publish findings and translate cutting-edge research into product features.',
'• M.S. or Ph.D. in Computer Science or related quantitative field.\n• 2+ years working with PyTorch and huggingface transformers.\n• Strong Python programming and algorithmic skills.',
'• Top-of-market compensation and equity\n• Dedicated GPU compute cluster\n• Flexible hours and remote setup',
'2026-12-20', 'active', TRUE, FALSE),

(5, 4, 'Financial Systems Backend Engineer (Python / SQL)', 'Software Engineering', 'Full-time', 'Senior', 'Chicago, IL', FALSE, 135000.00, 170000.00, 'USD',
'Apex FinTech is seeking an experienced Backend Engineer to build robust transaction ledger processing and real-time risk calculation pipelines.',
'• Implement high-throughput transaction APIs and settlement pipelines.\n• Optimize relational database queries and indexing strategies.\n• Ensure strict data consistency and regulatory compliance standards.',
'• 4+ years building backend systems in Python or Go.\n• Deep knowledge of SQL transactions, locking, isolation levels, and indexing.\n• Experience with financial systems, message queues, or fintech is a plus.',
'• Performance-based annual bonuses\n• 401(k) with 6% employer match\n• Downtown Chicago office with catered lunches',
'2026-12-25', 'active', TRUE, TRUE),

(6, 4, 'Frontend React Developer (Internship)', 'Software Engineering', 'Internship', 'Entry', 'Chicago, IL', TRUE, 45000.00, 60000.00, 'USD',
'Exciting 6-month paid internship opportunity for enthusiastic developers looking to build modern dashboards and data visualizations.',
'• Build responsive components using React and modern CSS.\n• Integrate RESTful API endpoints for dynamic trading dashboards.\n• Write automated unit and integration tests for front-end modules.',
'• Enrolled in or recently graduated with a CS degree or equivalent.\n• Solid grasp of JavaScript, React hooks, and CSS flexbox/grid.\n• Passion for learning and building polished user interfaces.',
'• 1-on-1 mentorship with principal engineers\n• Full-time conversion potential\n• Flexible scheduling for academic coursework',
'2026-11-28', 'active', TRUE, FALSE),

(7, 2, 'Product Marketing Specialist', 'Marketing & Sales', 'Contract', 'Mid', 'Remote', TRUE, 70000.00, 90000.00, 'USD',
'Help shape TechCorp messaging, launch campaigns, and sales enablement collateral for enterprise SaaS offerings.',
'• Craft product positioning and customer case studies.\n• Coordinate launch timelines with product and sales leaders.\n• Analyze conversion metrics and customer feedback.',
'• 2+ years of B2B SaaS product marketing experience.\n• Exceptional written communication and storytelling abilities.\n• Data-oriented mindset with familiarity in web analytics.',
'• Flexible contract terms\n• Performance bonuses\n• Fully remote work',
'2026-12-10', 'active', TRUE, FALSE);

-- 5. Sample Applications
INSERT INTO `applications` (`id`, `job_id`, `job_seeker_id`, `status`, `cover_letter`, `resume_url`, `employer_notes`) VALUES
(1, 1, 5, 'Shortlisted', 'Dear Hiring Team, I am thrilled to apply for the Senior Full-Stack React & Python Engineer position. Based in Bengaluru with over 5 years developing scalable web apps with React and Flask, I believe my skills match your requirements closely.', 'uploads/resumes/demo_shruti_rajput_resume.pdf', 'Impressive GitHub portfolio and solid Flask experience. Candidate scheduled for technical screen.'),
(2, 3, 6, 'Interview', 'Hello Marcus, I have followed InnovateLabs AI work on user tooling and would love to bring my UX research and design system expertise to your growing product team.', 'uploads/resumes/demo_sarah_connor_resume.pdf', 'Portfolio is top tier. Inviting for portfolio walkthrough interview on Thursday.'),
(3, 4, 7, 'Pending', 'To the hiring team, my research and work in NLP model optimization aligns directly with your mission at InnovateLabs AI. Looking forward to discussing how I can contribute.', 'uploads/resumes/demo_david_kim_resume.pdf', 'Reviewing publication history and PyTorch experience.');

-- 6. Sample Saved Jobs
INSERT INTO `saved_jobs` (`id`, `user_id`, `job_id`) VALUES
(1, 5, 2),
(2, 5, 5),
(3, 6, 1),
(4, 7, 1);

-- 7. Sample Notifications
INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `type`, `is_read`, `link`) VALUES
(1, 5, 'Application Status Updated', 'Your application for Senior Full-Stack React & Python Engineer at TechCorp Global has been moved to Shortlisted!', 'success', FALSE, '/job-seeker/applications'),
(2, 6, 'Interview Invitation', 'InnovateLabs AI has invited you to an interview for Senior UI/UX Product Designer.', 'info', FALSE, '/job-seeker/applications'),
(3, 2, 'New Application Received', 'Shruti Rajput applied for Senior Full-Stack React & Python Engineer.', 'info', TRUE, '/employer/applicants');
