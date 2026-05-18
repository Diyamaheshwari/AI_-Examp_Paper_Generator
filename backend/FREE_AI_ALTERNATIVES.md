# Free AI Alternatives for Question Generation

## 🎯 Top Free AI Services

### 1. **Google Gemini (Recommended)**
- **Free Tier**: 15 requests/minute, 1,500 requests/day
- **Models**: gemini-pro, gemini-pro-vision
- **Setup**: Easy API key from Google AI Studio
- **Quality**: Excellent for educational content

### 2. **Hugging Face**
- **Free Tier**: 30,000 requests/month
- **Models**: Many open-source models (Llama, Mistral, etc.)
- **Setup**: Free API key
- **Quality**: Good, varied model options

### 3. **Groq**
- **Free Tier**: 30 requests/minute
- **Models**: Llama 3, Mixtral, Gemma
- **Setup**: Very easy API key
- **Quality**: Very fast, good responses

### 4. **Ollama (Self-hosted)**
- **Cost**: Completely free (runs locally)
- **Models**: Llama 3, Mistral, Code Llama
- **Setup**: Install on your machine
- **Quality**: Excellent, no API limits

### 5. **Cohere**
- **Free Tier**: 1,000 requests/month
- **Models**: Command, Command R+
- **Setup**: Easy API key
- **Quality**: Good for structured responses

## 🚀 Quick Implementation Guide

### Option 1: Google Gemini (Easiest)
1. Visit: https://aistudio.google.com/app/apikey
2. Create API key (free)
3. Add to .env: `GEMINI_API_KEY=your_key_here`
4. Update AiController to use Gemini

### Option 2: Groq (Fastest)
1. Visit: https://console.groq.com/keys
2. Create API key (free)
3. Add to .env: `GROQ_API_KEY=your_key_here`
4. Update AiController to use Groq

### Option 3: Ollama (Completely Free)
1. Install: https://ollama.com/
2. Pull model: `ollama pull llama3`
3. Run locally: `ollama serve`
4. No API key needed!

## 💡 My Recommendation

**Start with Google Gemini** because:
- Generous free tier (1,500 requests/day)
- Excellent for educational content
- Easy to implement
- High-quality responses
- Reliable service

## 🔧 Next Steps

Which AI would you like me to implement? I can:
1. **Google Gemini** - Best all-around choice
2. **Groq** - Fastest responses
3. **Ollama** - Completely free local option
4. **Multiple providers** - Fallback system

Just tell me which one you prefer and I'll set it up immediately!
