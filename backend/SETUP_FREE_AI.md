# Setup Free AI Services - Quick Guide

## 🚀 Get Your Free API Keys in 2 Minutes

### 1. Google Gemini (Recommended - 1,500 requests/day)

1. **Visit**: https://aistudio.google.com/app/apikey
2. **Click**: "Create API Key"
3. **Choose**: "Create new project" or use existing
4. **Copy**: Your API key
5. **Add to .env**:
   ```
   GEMINI_API_KEY=your_gemini_key_here
   ```

### 2. Groq (Fastest - 30 requests/minute)

1. **Visit**: https://console.groq.com/keys
2. **Sign up** (free)
3. **Click**: "Create API Key"
4. **Name**: "ExamGen"
5. **Copy**: Your API key
6. **Add to .env**:
   ```
   GROQ_API_KEY=your_groq_key_here
   ```

### 3. Ollama (Completely Free - Local)

1. **Download**: https://ollama.com/
2. **Install**: Run the installer
3. **Pull model**: Open terminal and run:
   ```bash
   ollama pull llama3
   ```
4. **Start service**: 
   ```bash
   ollama serve
   ```

## 🔧 Quick Setup Steps

### Step 1: Add API Keys to .env
Open `d:\NewProject\backend\.env` and add:
```env
# Free AI Service API Keys
GEMINI_API_KEY=your_gemini_key_here
GROQ_API_KEY=your_groq_key_here
```

### Step 2: Clear Cache
```bash
php artisan config:clear
```

### Step 3: Test Configuration
```bash
php artisan tinker
> echo app('App\Services\AIService')->getAvailableProviders();
```

### Step 4: Test AI Generation
```bash
php artisan tinker
> $ai = app('App\Services\AIService');
> $result = $ai->generateQuestion('Mathematics', 'Algebra', 'Medium', 'MCQ');
> print_r($result);
```

## 🎯 Recommended Setup

**Option A: Gemini Only (Easiest)**
- Get Gemini API key
- Add to .env
- Ready to go!

**Option B: Gemini + Groq (Best)**
- Get both keys
- System will use Gemini first, fallback to Groq
- Maximum reliability

**Option C: All Three (Complete)**
- Add all API keys
- Automatic failover between services
- Best uptime

## 🧪 Test Your Setup

1. **Check available providers**:
   ```bash
   curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8000/api/ai-providers
   ```

2. **Test question generation**:
   Use the AI Question Generator in your web app

3. **Monitor logs**:
   ```bash
   tail -f storage/logs/laravel.log | grep "AI"
   ```

## 📊 Service Limits

| Service | Free Tier | Speed | Quality |
|---------|-----------|-------|---------|
| Gemini | 1,500/day | Fast | Excellent |
| Groq | 30/min | Very Fast | Very Good |
| OpenAI | Quota Limited | Fast | Excellent |

## 🎉 Success Indicators

✅ **API Test Works**: `php artisan tinker` test succeeds  
✅ **Providers Listed**: `/api/ai-providers` shows services  
✅ **Questions Generate**: AI Question Generator works  
✅ **Logs Show Success**: "AI question generated using [provider]"  

## 🔧 Troubleshooting

**"API key not configured"**:
- Add keys to .env file
- Run `php artisan config:clear`

**"All AI providers failed"**:
- Check internet connection
- Verify API keys are correct
- Check service status pages

**"Invalid JSON response"**:
- Try again (sometimes AI responses vary)
- Check logs for details

---

**🚀 Ready? Start with Gemini - it's the easiest and most reliable free option!**
