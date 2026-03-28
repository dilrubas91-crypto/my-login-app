const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(__dirname));

/**
 * ১. Supabase সেটিংস
 */
const supabaseUrl = 'https://ocdnmaejdrnbcovfbukv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9jZG5tYWVqZHJuYmNvdmZidWt2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2MzMwODAsImV4cCI6MjA5MDIwOTA4MH0.2cFLD8QxoRykiuIgjxIXHDWOreQaJnsLYlKmr6GpYhI';
const supabase = createClient(supabaseUrl, supabaseKey);

// ২. লগইন API
app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    
    try {
        const { data, error } = await supabase
            .from('users')
            .select('name, email') 
            .eq('email', email)
            .eq('password', password)
            .single();

        if (error || !data) {
            return res.json({ success: false, message: "ভুল ইমেইল বা পাসওয়ার্ড!" });
        }

        res.json({ success: true, message: "লগইন সফল হয়েছে!", name: data.name });
    } catch (err) {
        res.status(500).json({ success: false, message: "সার্ভারে সমস্যা হচ্ছে।" });
    }
});

// ৩. রেজিস্ট্রেশন (Register) API
app.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const { data: existingUser } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .single();

        if (existingUser) {
            return res.json({ success: false, message: "এই ইমেইল দিয়ে অলরেডি অ্যাকাউন্ট আছে!" });
        }

        const { error } = await supabase
            .from('users')
            .insert([{ name, email, password }]);

        if (error) throw error;
        res.json({ success: true, message: "রেজিস্ট্রেশন সফল হয়েছে! এখন লগইন করুন।" });
    } catch (err) {
        res.status(500).json({ success: false, message: "রেজিস্ট্রেশন করতে সমস্যা হচ্ছে।" });
    }
});

// ৪. পেজ রাউটস (Routes)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'register.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// ৫. সার্ভার পোর্ট (Vercel-এর জন্য আপডেট করা হয়েছে)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("------------------------------------------");
    console.log(`সার্ভার চালু হয়েছে পোর্ট: ${PORT}`);
    console.log("প্রজেক্টটি এখন Vercel-এ হোস্ট করার জন্য প্রস্তুত!");
    console.log("------------------------------------------");
});

// Vercel-এর জন্য এই লাইনটি অত্যন্ত জরুরি
module.exports = app;