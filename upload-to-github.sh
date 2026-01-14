#!/bin/bash
# سكريبت رفع لمستودع GitHub
# Upload script for GitHub repository

echo "════════════════════════════════════════════════════════════"
echo "  LocalAI Nexus - رفع لمستودع GitHub"
echo "════════════════════════════════════════════════════════════"
echo ""
echo "اتبع الخطوات التالية:"
echo ""
echo "1. أنشئ مستودع جديد على GitHub:"
echo "   https://github.com/new"
echo "   - اسم المستودع: nexus-ai-platform"
echo "   - اجعله: Public"
echo "   - لا تضف README"
echo ""
echo "2. انسخ الأوامر التالية:"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cat << 'COMMANDS'
cd /workspace/ai-chat-platform
git init
git add .
git commit -m "Initial commit - LocalAI Nexus AI Chat Platform"
git branch -M main
git remote add origin https://github.com/USERNAME/nexus-ai-platform.git
git push -u origin main
COMMANDS
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "3. استبدل USERNAME باسم المستخدم الخاص بك"
echo ""
echo "4. بعد الرفع، الملف سيكون متاحاً هنا:"
echo "   https://github.com/USERNAME/nexus-ai-platform/archive/main.zip"
echo ""
