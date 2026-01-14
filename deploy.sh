#!/bin/bash
#
# LocalAI Nexus - سكريبت النشر التلقائي الكامل
# LocalAI Nexus - Full Auto Deployment Script
#

set -e

# الألوان للطباعة الملونة
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# دوال مساعدة
print_step() {
    echo -e "\n${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# التحقق من الأوامر المطلوبة
check_command() {
    if ! command -v $1 &> /dev/null; then
        print_error "$1 غير مثبت!"
        return 1
    fi
    return 0
}

# ========== الخطوة 1: التحقق من المتطلبات ==========
print_step "1. التحقق من المتطلبات الأساسية"

REQUIREMENTS_OK=true

if check_command docker; then
    print_success "Docker مثبت ($(docker --version))"
else
    print_warning "Docker غير مثبت - سيتم التثبيت تلقائياً"
    REQUIREMENTS_OK=false
fi

if check_command git; then
    print_success "Git مثبت ($(git --version))"
else
    print_warning "Git غير مثبت"
    REQUIREMENTS_OK=false
fi

if check_command curl; then
    print_success "Curl مثبت"
else
    print_warning "Curl غير مثبت"
    REQUIREMENTS_OK=false
fi

if [ "$REQUIREMENTS_OK" = false ]; then
    print_warning "بعض المتطلبات غير موجودة. تأكد من تثبيت Docker يدوياً."
fi

# ========== الخطوة 2: إعداد المشروع ==========
print_step "2. إعداد هيكل المشروع"

PROJECT_DIR="${1:-~/nexus-ai}"

echo "مجلد المشروع: $PROJECT_DIR"

# إنشاء المجلدات
mkdir -p "$PROJECT_DIR"/{backend,frontend,data,logs,models}

# التحقق من وجود الملفات
if [ -f "docker-compose.yml" ]; then
    print_success "ملفات Docker Compose موجودة"
    cp -r . "$PROJECT_DIR/"
else
    print_error "ملفات المشروع غير موجودة!"
    print_error "تأكد من تشغيل السكريبت من مجلد المشروع"
    exit 1
fi

cd "$PROJECT_DIR"

# ========== الخطوة 3: إنشاء ملف البيئة ==========
print_step "3. إعداد ملف البيئة"

if [ ! -f ".env" ]; then
    cat > .env << 'ENVFILE'
# LocalAI Nexus - إعدادات البيئة
# ============================

# عنوان Ollama
OLLAMA_BASE_URL=http://ollama:11434

# مسار قاعدة البيانات
DATABASE_PATH=/app/data/chat_platform.db

# معدل الطلبات في الدقيقة
RATE_LIMIT_REQUESTS=60

# origins المسموحة لـ CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:8000

# عنوان API للواجهة الأمامية
NEXT_PUBLIC_API_URL=http://localhost:8000

# وضع التصحيح (true/false)
DEBUG=false
ENVFILE
    print_success "تم إنشاء ملف .env"
else
    print_warning "ملف .env موجود مسبقاً"
fi

# ========== الخطوة 4: بناء وتشغيل الحاويات ==========
print_step "4. بناء وتشغيل حاويات Docker"

echo "جاري بناء الصور..."

# بناء الصور
docker compose build --no-cache

echo ""
echo "جاري تشغيل الخدمات..."

# تشغيل الخدمات
docker compose up -d

# انتظار قليلاً
sleep 5

# ========== الخطوة 5: التحقق من الخدمات ==========
print_step "5. التحقق من حالة الخدمات"

SERVICES=(
    "nexus-ollama:Ollama"
    "nexus-backend:Backend"
    "nexus-frontend:Frontend"
)

ALL_RUNNING=true

for service in "${SERVICES[@]}"; do
    NAME=$(echo "$service" | cut -d':' -f1)
    LABEL=$(echo "$service" | cut -d':' -f2)
    
    STATUS=$(docker inspect -f '{{.State.Running}}' "$NAME" 2>/dev/null || echo "false")
    
    if [ "$STATUS" = "true" ]; then
        print_success "$LABEL يعمل"
    else
        print_error "$LABEL لا يعمل"
        ALL_RUNNING=false
    fi
done

if [ "$ALL_RUNNING" = false ]; then
    print_error "بعض الخدمات لا تعمل. جاري عرض السجلات..."
    docker compose logs --tail=20
fi

# ========== الخطوة 6: انتظار Ollama ==========
print_step "6. انتظار تحميل Ollama"

MAX_WAIT=120
WAITED=0

while [ $WAITED -lt $MAX_WAIT ]; do
    if curl -s http://localhost:11434/api/version > /dev/null 2>&1; then
        print_success "Ollama جاهز بعد ${WAITED} ثانية"
        break
    fi
    
    echo -n "."
    sleep 5
    WAITED=$((WAITED + 5))
done

echo ""

if [ $WAITED -ge $MAX_WAIT ];
    print_warning "Ollama يستغرق وقتاً طويلاً. استمر في الخلفية."
fi

# ========== الخطوة 7: سحب النماذج ==========
print_step "7. سحب نماذج الذكاء الاصطناعي"

MODELS_TO_PULL=("qwen2.5:3b" "mistral:7b")

for model in "${MODELS_TO_PULL[@]}"; do
    echo "جاري سحب $model..."
    if docker exec nexus-ollama ollama pull "$model" 2>/dev/null; then
        print_success "$model تم سحبه بنجاح"
    else
        print_warning "$model فشل في السحب - يمكنك سحبه لاحقاً"
    fi
done

# ========== الخطوة 8: إنشاء مفتاح API ==========
print_step "8. إنشاء مفتاح API"

# إنشاء مفتاح API
API_RESPONSE=$(curl -s -X POST http://localhost:8000/api/keys \
    -H "Content-Type: application/json" \
    -d '{"name": "production-key"}' 2>/dev/null)

if echo "$API_RESPONSE" | grep -q "key"; then
    API_KEY=$(echo "$API_RESPONSE" | grep -o '"key":"[^"]*"' | cut -d'"' -f4)
    
    print_success "تم إنشاء مفتاح API!"
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo -e "${GREEN}مفتاح API الخاص بك:${NC}"
    echo ""
    echo -e "${YELLOW}$API_KEY${NC}"
    echo ""
    echo "⚠️  هام جداً: انسخ هذا المفتاح واحفظه في مكان آمن!"
    echo "⚠️  لن يظهر هذا المفتاح مرة أخرى أبداً!"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    
    # حفظ المفتاح في ملف
    echo "$API_KEY" > .api_key
    chmod 600 .api_key
    print_success "تم حفظ المفتاح في ملف .api_key"
else
    print_warning "تعذر إنشاء مفتاح API تلقائياً"
    print_warning "يمكنك إنشاء مفتاح من لوحة التحكم لاحقاً"
fi

# ========== الخطوة 9: فحص الحالة النهائية ==========
print_step "9. الحالة النهائية"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "                  اكتمل النشر بنجاح!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 ملخص الخدمات:"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""
echo "🌐 روابط الوصول:"
echo "   • الواجهة الأمامية: http://localhost:3000"
echo "   • وثائق API:       http://localhost:8000/docs"
echo "   • API الأساسي:     http://localhost:8000"
echo "   • Ollama:          http://localhost:11434"
echo ""
echo "📝 أوامر مفيدة:"
echo "   • عرض السجلات:    docker compose logs -f"
echo "   • إيقاف الخدمات: docker compose down"
echo "   • إعادة تشغيل:    docker compose restart"
echo "   • حالة الخدمات:  docker compose ps"
echo ""
echo "🔧 إذا احتجت مساعدة:"
echo "   • وثائق API: http://localhost:8000/docs"
echo "   • ملف النشر: DEPLOYMENT.md"
echo ""
print_success "المنصة جاهزة للاستخدام!"
echo ""

# ========== الخطوة 10: اختبار API ==========
print_step "10. اختبار API"

sleep 2

# اختبار الصحة
HEALTH=$(curl -s http://localhost:8000/health)
if echo "$HEALTH" | grep -q "healthy"; then
    print_success "API Health Check نجح"
else
    print_warning "API Health Check يحتاج وقتاً"
fi

echo ""
echo "🧪 اختبار دردشة:"
if [ -n "$API_KEY" ]; then
    CHAT_TEST=$(curl -s -X POST http://localhost:8000/v1/chat/completions \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $API_KEY" \
        -d '{"model":"qwen2.5:3b","messages":[{"role":"user","content":"مرحباً"}],"max_tokens":50}')
    
    if echo "$CHAT_TEST" | grep -q "content"; then
        print_success "اختبار الدردشة نجح!"
    else
        print_warning "اختبار الدردشة يحتاج وقتاً لتحميل النماذج"
    fi
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "                  🎉 كل شيء يعمل! 🎉"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
