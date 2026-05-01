const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const db = require('../config/database');

// Simple validation helper
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'name, email, and message are required' });
    }
    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }
    if (name.length > 100 || subject?.length > 200 || message.length > 2000) {
      return res.status(400).json({ error: 'Input too long' });
    }

    // Save to database
    await db.query(
      `INSERT INTO contact_messages (name, email, subject, message, ip_address)
       VALUES ($1, $2, $3, $4, $5)`,
      [name.trim(), email.trim().toLowerCase(), subject?.trim() || 'Portfolio Contact', message.trim(), req.ip]
    ).catch(err => console.warn('DB save failed (non-critical):', err.message));

    // Send email via Nodemailer
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });

      // Email to portfolio owner
      await transporter.sendMail({
        from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_TO || process.env.EMAIL_USER,
        replyTo: email,
        subject: `[Portfolio] ${subject || 'New Contact Message'} — from ${name}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:2rem;background:#f9f9f9;border-radius:8px">
            <h2 style="color:#1a1a1a;border-bottom:2px solid #c8a96e;padding-bottom:1rem">New Portfolio Message</h2>
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:.5rem;color:#555;width:100px"><strong>Name</strong></td><td style="padding:.5rem">${name}</td></tr>
              <tr><td style="padding:.5rem;color:#555"><strong>Email</strong></td><td style="padding:.5rem"><a href="mailto:${email}">${email}</a></td></tr>
              <tr><td style="padding:.5rem;color:#555"><strong>Subject</strong></td><td style="padding:.5rem">${subject || 'N/A'}</td></tr>
            </table>
            <div style="margin-top:1.5rem;padding:1.5rem;background:#fff;border-radius:6px;border-left:3px solid #c8a96e">
              <p style="margin:0;line-height:1.7;color:#333">${message.replace(/\n/g, '<br>')}</p>
            </div>
            <p style="margin-top:1.5rem;color:#999;font-size:.8rem">Sent from portfolio contact form at ${new Date().toLocaleString()}</p>
          </div>`
      });

      // Auto-reply to sender
      await transporter.sendMail({
        from: `"Alex Morgan" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Thanks for reaching out!',
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:2rem">
            <h2>Hey ${name}! 👋</h2>
            <p>Thanks for your message. I've received it and will get back to you within 1–2 business days.</p>
            <p>In the meantime, feel free to check out my work on <a href="https://github.com">GitHub</a>.</p>
            <p>Best,<br><strong>Alex Morgan</strong></p>
          </div>`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Your message has been sent successfully!'
    });

  } catch (err) {
    console.error('Contact form error:', err.message);
    res.status(500).json({ error: 'Failed to send message. Please try again.' });
  }
});

// GET /api/contact — admin view of messages
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, name, email, subject, created_at, read FROM contact_messages ORDER BY created_at DESC LIMIT 50'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching messages:', err.message);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

module.exports = router;
