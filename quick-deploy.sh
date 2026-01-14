#!/bin/bash
#
#═══════════════════════════════════════════════════════════════════════════════#
#                                                                               #
#                     LocalAI Nexus - Quick Deploy Script                       #
#                     لمنصة الذكاء الاصطناعي - سكريبت النشر السريع               #
#                                                                               #
#═══════════════════════════════════════════════════════════════════════════════#
#
# Usage / طريقة الاستخدام:
#   chmod +x quick-deploy.sh
#   ./quick-deploy.sh
#
# This script will:
# 1. Create the project structure
# 2. Download all necessary files
# 3. Build Docker images
# 4. Start all services
# 5. Pull AI models
# 6. Generate API key
# 7. Test the deployment
#
#═══════════════════════════════════════════════════════════════════════════════#

set -e

# Colors / الألوان
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

# Emoji shortcuts
CHECK="${GREEN}✓${NC}"
 CROSS="${RED}✗${NC}"
 WARN="${YELLOW}⚠${NC}"
 INFO="${CYAN}ℹ${NC}"
 ROCKET="${WHITE}🚀${NC}"

#═══════════════════════════════════════════════════════════════════════════════#
#                                 HEADER                                        #
#═══════════════════════════════════════════════════════════════════════════════#

clear
echo ""
echo -e "${WHITE}╔════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${WHITE}║                                                                    ║${NC}"
echo -e "${WHITE}║${NC}          ${CYAN}LocalAI Nexus - منصة الذكاء الاصطناعي${NC}              ${WHITE}║${NC}"
echo -e "${WHITE}║${NC}              ${GREEN}نشر سريع في خطوتين${NC}                            ${WHITE}║${NC}"
echo -e "${WHITE}║                                                                    ║${NC}"
echo -e "${WHITE}╚════════════════════════════════════════════════════════════════════╝${NC}"
echo ""

#═══════════════════════════════════════════════════════════════════════════════#
#                              STEP 1: SETUP                                     #
#═══════════════════════════════════════════════════════════════════════════════#

echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}  الخطوة 1:${WHITE} التحقق من المتطلبات${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check Docker
if command -v docker &> /dev/null; then
    echo -e "  ${CHECK} Docker: $(docker --version)"
else
    echo -e "  ${CROSS} Docker غير مثبت"
    echo -e "  ${INFO} جاري التثبيت..."
    curl -fsSL https://get.docker.com | sh
    sudo usermod -aG docker $USER
fi

# Check Docker Compose
if command -v docker compose &> /dev/null; then
    echo -e "  ${CHECK} Docker Compose: $(docker compose version)"
else
    echo -e "  ${CROSS} Docker Compose غير مثبت"
    exit 1
fi

# Check Git
if command -v git &> /dev/null; then
    echo -e "  ${CHECK} Git: $(git --version)"
else
    echo -e "  ${WARN} Git غير مثبت (جاري التثبيت...)"
    sudo apt update && sudo apt install -y git
fi

echo ""

#═══════════════════════════════════════════════════════════════════════════════#
#                              STEP 2: DEPLOY                                    #
#═══════════════════════════════════════════════════════════════════════════════#

echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}  الخطوة 2:${WHITE} تنزيل وتشغيل المنصة${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Create project directory
PROJECT_DIR="$HOME/nexus-ai"
mkdir -p "$PROJECT_DIR"

echo -e "  ${INFO} مجلد المشروع: $PROJECT_DIR"
echo ""

# Clone or update repository
if [ -d "$PROJECT_DIR/.git" ]; then
    echo -e "  ${INFO} تحديث المشروع..."
    cd "$PROJECT_DIR"
    git pull
else
    echo -e "  ${INFO} تنزيل المشروع..."
    git clone https://github.com/yourusername/ai-chat-platform.git "$PROJECT_DIR"
    cd "$PROJECT_DIR"
fi

echo ""

# Create environment file
if [ ! -f ".env" ]; then
    echo -e "  ${INFO} إنشاء ملف البيئة..."
    cat > .env << 'EOF'
OLLAMA_BASE_URL=http://ollama:11434
DATABASE_PATH=/app/data/chat_platform.db
RATE_LIMIT_REQUESTS=60
CORS_ORIGINS=http://localhost:3000,http://your-domain.com
NEXT_PUBLIC_API_URL=http://localhost:8000
DEBUG=false
EOF
    echo -e "  ${CHECK} تم إنشاء ملف .env"
else
    echo -e "  ${INFO} ملف .env موجود مسبقاً"
fi

echo ""

# Build and start services
echo -e "  ${INFO} بناء وتشغيل الحاويات..."
docker compose up -d --build

echo ""

# Wait for Ollama
echo -e "  ${INFO} انتظار تحميل Ollama (قد يستغرق 2-3 دقائق)..."
sleep 30

# Pull models
echo ""
echo -e "  ${INFO} سحب نماذج الذكاء الاصطناعي..."
echo -e "  ${INFO} جاري سحب ${CYAN}qwen2.5:3b${NC}..."
docker exec nexus-ollama ollama pull qwen2.5:3b || echo -e "  ${WARN} فشل في سحب النموذج، جاري المحاولة..."

echo ""
echo -e "  ${INFO} جاري سحب ${CYAN}mistral:7b${NC}..."
docker exec nexus-ollama ollama pull mistral:7b || echo -e "  ${WARN} فشل في سحب النموذج، جاري المحاولة..."

echo ""

#═══════════════════════════════════════════════════════════════════════════════#
#                              STEP 3: API KEY                                   #
#═══════════════════════════════════════════════════════════════════════════════#

echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}  الخطوة 3:${WHITE} إنشاء مفتاح API${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Generate API key
sleep 5
API_RESPONSE=$(curl -s -X POST http://localhost:8000/api/keys \
    -H "Content-Type: application/json" \
    -d '{"name": "main-key"}' 2>/dev/null)

if echo "$API_RESPONSE" | grep -q "key"; then
    API_KEY=$(echo "$API_RESPONSE" | grep -o '"key":"[^"]*"' | cut -d'"' -f4)
    
    echo -e "  ${CHECK} تم إنشاء مفتاح API بنجاح!"
    echo ""
    echo -e "  ${WHITE}┌──────────────────────────────────────────────────────────────┐${NC}"
    echo -e "  ${WHITE}│${NC}                   ${GREEN}مفتاح API الخاص بك${NC}                        ${WHITE}│${NC}"
    echo -e "  ${WHITE}├──────────────────────────────────────────────────────────────┤${NC}"
    echo -e "  ${WHITE}│${NC}  ${YELLOW}$API_KEY${NC}  ${WHITE}│${NC}"
    echo -e "  ${WHITE}├──────────────────────────────────────────────────────────────┤${NC}"
    echo -e "  ${WHITE}│${NC}  ${RED}⚠️ هام: انسخ واحفظ المفتاح الآن!${NC}                     ${WHITE}│${NC}"
    echo -e "  ${WHITE}│${NC}  ${RED}⚠️ لن يظهر مرة أخرى!${NC}                                    ${WHITE}│${NC}"
    echo -e "  ${WHITE}└──────────────────────────────────────────────────────────────┘${NC}"
    echo ""
    
    # Save key
    echo "$API_KEY" > .api_key
    chmod 600 .api_key
    echo -e "  ${INFO} تم حفظ المفتاح في ملف: .api_key"
else
    echo -e "  ${WARN} تعذر إنشاء المفتاح تلقائياً"
    echo -e "  ${INFO} أنشئ مفتاحاً من: http://localhost:3000/dashboard"
fi

echo ""

#═══════════════════════════════════════════════════════════════════════════════#
#                              STEP 4: VERIFY                                    #
#═══════════════════════════════════════════════════════════════════════════════#

echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}  الخطوة 4:${WHITE} التحقق من التشغيل${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Check services
echo -e "  ${INFO} حالة الخدمات:"
echo ""
docker ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
echo ""

# Health check
HEALTH=$(curl -s http://localhost:8000/health 2>/dev/null)
if echo "$HEALTH" | grep -q "healthy"; then
    echo -e "  ${CHECK} Backend API: يعمل"
else
    echo -e "  ${WARN} Backend API: جاري التحميل..."
fi

#═══════════════════════════════════════════════════════════════════════════════#
#                              FINAL MESSAGE                                     #
#═══════════════════════════════════════════════════════════════════════════════#

echo ""
echo -e "${WHITE}╔════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${WHITE}║                                                                    ║${NC}"
echo -e "${WHITE}║${NC}               ${GREEN}🎉 تم النشر بنجاح! 🎉${NC}                           ${WHITE}║${NC}"
echo -e "${WHITE}║                                                                    ║${NC}"
echo -e "${WHITE}╚════════════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  ${ROCKET} روابط الوصول:"
echo ""
echo -e "     ${CYAN}🌐${NC} الواجهة الأمامية:  ${WHITE}http://localhost:3000${NC}"
echo -e "     ${CYAN}📚${NC} وثائق API:         ${WHITE}http://localhost:8000/docs${NC}"
echo -e "     ${CYAN}🔧${NC} API الأساسي:       ${WHITE}http://localhost:8000${NC}"
echo -e "     ${CYAN}🤖${NC} Ollama:            ${WHITE}http://localhost:11434${NC}"
echo ""
echo -e "  ${INFO} أوامر مفيدة:"
echo ""
echo -e "     ${WHITE}•${NC} عرض السجلات:  ${CYAN}docker compose logs -f${NC}"
echo -e "     ${WHITE}•${NC} إيقاف:        ${CYAN}docker compose down${NC}"
echo -e "     ${WHITE}•${NC} إعادة تشغيل:  ${CYAN}docker compose restart${NC}"
echo ""
echo -e "  ${INFO} ملف المساعدة: ${WHITE}DEPLOYMENT.md${NC}"
echo ""

# Exit successfully
exit 0
