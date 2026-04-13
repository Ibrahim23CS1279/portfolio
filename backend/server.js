// ============================================================
// server.js — Mohammed Ibrahim J Portfolio Backend
// Stack: Node.js + Express + MongoDB (Mongoose) + Nodemailer
// ============================================================

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── MIDDLEWARE ──────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

// ─── MONGODB CONNECTION ──────────────────────────────────────
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB error:', err));

// ─── MODELS ──────────────────────────────────────────────────

// Project Schema
const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true }, // e.g. "UI/UX Design", "Web Development"
  badge: String,
  description: String,
  points: [String],
  techStack: [String],
  githubUrl: String,
  liveUrl: String,
  featured: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

// Certification Schema
const certSchema = new mongoose.Schema({
  name: { type: String, required: true },
  issuer: { type: String, required: true },
  type: { type: String, enum: ['platform', 'award', 'event'], required: true },
  year: Number,
  credentialUrl: String,
  order: { type: Number, default: 0 },
});

// Contact Message Schema
const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const Project = mongoose.model('Project', projectSchema);
const Certification = mongoose.model('Certification', certSchema);
const Contact = mongoose.model('Contact', contactSchema);

// ─── EMAIL TRANSPORTER ───────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Use Gmail App Password
  },
});

// ─── ROUTES ──────────────────────────────────────────────────

// Health check
app.get('/', (req, res) => res.json({ message: 'Portfolio API running 🚀', version: '1.0.0' }));

// GET /projects — all projects sorted by order
app.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ order: 1, createdAt: -1 });
    res.json({ success: true, data: projects });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /projects — create new project (admin)
app.post('/projects', async (req, res) => {
  try {
    const project = await Project.create(req.body);
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// PUT /projects/:id — update project
app.put('/projects/:id', async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!project) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, data: project });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// DELETE /projects/:id
app.delete('/projects/:id', async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Project deleted' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET /certifications — all certs
app.get('/certifications', async (req, res) => {
  try {
    const certs = await Certification.find().sort({ order: 1 });
    res.json({ success: true, data: certs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /certifications — add new cert
app.post('/certifications', async (req, res) => {
  try {
    const cert = await Certification.create(req.body);
    res.status(201).json({ success: true, data: cert });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// DELETE /certifications/:id
app.delete('/certifications/:id', async (req, res) => {
  try {
    await Certification.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Certification deleted' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST /contact — receive contact message
app.post('/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    // Save to DB
    const contact = await Contact.create({ name, email, message });

    // Send email notification
    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `New Message from ${name}`,
      html: `
        <h2>New Portfolio Contact</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
        <hr/>
        <small>Received at ${new Date().toLocaleString()}</small>
      `,
    });

    // Auto-reply to sender
    await transporter.sendMail({
      from: `"Mohammed Ibrahim J" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Thanks for reaching out!",
      html: `
        <h2>Hi ${name}!</h2>
        <p>Thanks for contacting me. I've received your message and will get back to you soon.</p>
        <br/>
        <p>— Mohammed Ibrahim J</p>
        <p><em>Computer Science Student, SJIT</em></p>
      `,
    });

    res.status(201).json({ success: true, message: 'Message sent!', data: contact });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /contact — get all messages (admin)
app.get('/contact', async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json({ success: true, data: messages });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── SEED DATA ENDPOINT ──────────────────────────────────────
app.post('/seed', async (req, res) => {
  try {
    await Project.deleteMany({});
    await Certification.deleteMany({});

    await Project.insertMany([
      {
        title: 'Pormi Mess',
        category: 'UI/UX Design',
        badge: 'UI/UX Design',
        description: 'Food ordering app designed in Figma with seamless navigation and user experience.',
        points: ['Wireframing & information architecture', 'High-fidelity interactive prototype', 'Accessibility-first design', 'Component library & design system'],
        techStack: ['Figma', 'UI/UX', 'Prototyping'],
        featured: true,
        order: 1,
      },
      {
        title: 'Personal Portfolio Website',
        category: 'Web Development',
        badge: 'Web Development',
        description: 'Responsive portfolio showcasing projects with clean UI and structured sections.',
        points: ['Mobile-first responsive design', 'Structured multi-section layout', 'Semantic HTML markup', 'CSS animations & interactions'],
        techStack: ['HTML', 'CSS', 'JavaScript'],
        featured: true,
        order: 2,
      },
    ]);

    await Certification.insertMany([
      { name: 'Branch Topper Certificate (Up to 2nd Year)', issuer: 'SJIT', type: 'award', order: 1 },
      { name: 'HTML Certification', issuer: 'Infosys Springboard', type: 'platform', order: 2 },
      { name: 'CSS Certification', issuer: 'Infosys Springboard', type: 'platform', order: 3 },
      { name: 'JavaScript Certification', issuer: 'Infosys Springboard', type: 'platform', order: 4 },
      { name: 'Front End Development', issuer: 'Infosys Springboard', type: 'platform', order: 5 },
      { name: 'Database Management System', issuer: 'NPTEL', type: 'platform', order: 6 },
      { name: 'Programming in Java', issuer: 'NPTEL', type: 'platform', order: 7 },
      { name: 'Python for Data Science', issuer: 'NPTEL', type: 'platform', order: 8 },
      { name: 'Web Development Workshop (JavaScript)', issuer: 'Syasans Career Analytics', type: 'platform', order: 9 },
      { name: 'Data Science in R and Python', issuer: 'Stigmata Techno Solution', type: 'platform', order: 10 },
      { name: 'UI/UX using Figma Workshop', issuer: 'Syasans Career Analytics', type: 'platform', order: 11 },
      { name: '1st Prize — Number Ninja', issuer: 'SJIT Maths Club', type: 'award', order: 12 },
      { name: '1st Prize — Mathmind Challenges', issuer: 'SJIT Maths Club', type: 'award', order: 13 },
      { name: 'Technical Symposium — Participant', issuer: 'MEC', type: 'event', order: 14 },
      { name: 'Technical Symposium — Participant', issuer: 'SIMATS', type: 'event', order: 15 },
      { name: 'Hackathon — Participant', issuer: 'Shri Prince Bhavani College', type: 'event', order: 16 },
      { name: '1st Prize — UI/UX Design', issuer: 'Sriram Engineering College', type: 'award', order: 17 },
      { name: 'Hackathon — Finalist', issuer: 'StudAi One, SRM IST', type: 'event', order: 18 },
    ]);

    res.json({ success: true, message: 'Database seeded successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
