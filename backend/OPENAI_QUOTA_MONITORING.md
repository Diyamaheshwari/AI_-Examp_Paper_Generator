# OpenAI Quota Monitoring Guide

This guide shows you how to monitor your OpenAI API quota and know when it's updated.

## 🎯 Quick Check Methods

### 1. Command Line (Recommended)
```bash
# Check current status
php artisan openai:check-quota

# Run detailed monitor
php monitor_quota.php

# Quick batch file (Windows)
check_quota.bat
```

### 2. Web API Endpoints
```bash
# Check current quota status
GET /api/quota/check

# Get last known status
GET /api/quota/status
```

### 3. Manual Browser Check
- Visit: https://platform.openai.com/account/usage
- Visit: https://platform.openai.com/account/billing

## 📊 Monitoring Options

### Option 1: Manual Checks
Run this command whenever you want to check:
```bash
php artisan openai:check-quota
```

### Option 2: Automated Monitoring (Recommended)

#### Windows:
1. Open Task Scheduler
2. Create new task → "OpenAI Quota Monitor"
3. Trigger: Every 6 hours
4. Action: Run program
   - Program: `php`
   - Arguments: `monitor_quota.php`
   - Start in: `D:\NewProject\backend`

#### Linux/Mac:
```bash
# Edit crontab
crontab -e

# Add this line (checks every 6 hours)
0 */6 * * * cd /path/to/your/backend && php monitor_quota.php
```

### Option 3: Real-time Monitoring
The system automatically:
- Logs every quota check to `storage/logs/laravel.log`
- Saves status to `storage/app/openai_status.json`
- Shows errors in the AI Question Generator interface

## 🔔 How to Know When Quota is Updated

### 1. Status Change Notifications
The monitor automatically detects changes:
- ✅ **From Exhausted → Available**: "🎉 Quota has been RESTORED!"
- ❌ **From Available → Exhausted**: "⚠️ Quota has been EXHAUSTED!"

### 2. Log Monitoring
Check the Laravel logs:
```bash
# View recent logs
tail -f storage/logs/laravel.log

# Search for quota messages
grep "quota" storage/logs/laravel.log
```

### 3. Status File
Check the saved status:
```bash
cat storage/app/openai_status.json
```

### 4. Web Interface
When quota is available, the AI Question Generator will work normally.
When exhausted, it shows: "OpenAI API quota exceeded. Please check your billing details."

## 🚀 What to Do When Quota is Exhausted

1. **Visit OpenAI Dashboard**: https://platform.openai.com/account/billing
2. **Add Credits** or **Upgrade Plan**
3. **Wait 5-10 minutes** for changes to propagate
4. **Verify**: Run `php artisan openai:check-quota`
5. **Test**: Try the AI Question Generator

## 📈 Monitoring Scripts

### Basic Check Command
```bash
php artisan openai:check-quota
```
Output:
- ✅ API Status: ACTIVE
- ✅ Quota Status: AVAILABLE
- ❌ API Status: ERROR
- ❌ Quota Status: EXHAUSTED

### Detailed Monitor
```bash
php monitor_quota.php
```
Provides:
- Current status
- Change detection
- Historical comparison
- Setup instructions

### Quick Batch File (Windows)
Double-click `check_quota.bat` for instant status check.

## 🔍 Troubleshooting

### API Key Issues
```bash
# Check if key is configured
php artisan tinker
> echo config('services.openai.key');
```

### Permission Issues
```bash
# Ensure storage is writable
chmod -R 755 storage/
```

### Network Issues
```bash
# Test API connectivity
curl -H "Authorization: Bearer YOUR_KEY" https://api.openai.com/v1/models
```

## 📋 Best Practices

1. **Check quota before important tasks**
2. **Set up automated monitoring**
3. **Monitor logs regularly**
4. **Keep backup API keys if possible**
5. **Set up billing alerts in OpenAI dashboard**

## 🎉 Success Indicators

When quota is updated and available:
- ✅ `php artisan openai:check-quota` shows "AVAILABLE"
- ✅ AI Question Generator works without errors
- ✅ Logs show "OpenAI quota check: Available"
- ✅ Status file shows `"available": true`

## 📞 Support

If issues persist:
1. Check OpenAI account status
2. Verify API key validity
3. Review Laravel logs: `storage/logs/laravel.log`
4. Test network connectivity to OpenAI

---

**Tip**: Set up the automated monitoring to get notified as soon as your quota is restored!
