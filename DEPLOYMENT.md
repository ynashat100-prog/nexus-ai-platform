# LocalAI Nexus - منصة الدردشة الذكية للنشر العام

## محتويات الدليل

- [مقدمة](#مقدمة)
- [المتطلبات](#المتطلبات)
- [الخطوة 1: تثبيت Docker و Docker Compose](#الخطوة-1-تثبيت-docker-و-docker-compose)
- [الخطوة 2: تنزيل المشروع](#الخطوة-2-تنزيل-المشروع)
- [الخطوة 3: إعداد البيئة](#الخطوة-3-إعداد-البيئة)
- [الخطوة 4: سحب نماذج الذكاء الاصطناعي](#الخطوة-4-سحب-نماذج-الذكاء-الاصطناعي)
- [الخطوة 5: تشغيل المنصة](#الخطوة-5-تشغيل-المنصة)
- [الخطوة 6: إنشاء مفتاح API](#الخطوة-6-إنشاء-مفتاح-api)
- [اختبار API مباشر](#اختبار-api-مباشر)
- [نشر على سحابة مجانية](#نشر-على-سحابة-مجانية)
- [استكشاف الأخطاء وإصلاحها](#استكشاف-الأخطاء-وإصلاحها)

---

## مقدمة

LocalAI Nexus هي منصة ذكاء اصطناعي متكاملة تعمل محلياً بدون الحاجة لأي خدمات سحابية مدفوعة. المنصة توفر:

- **API متوافق مع OpenAI** - يمكنك استخدام نفس الكود البرمجي
- **دعم نماذج متعددة** - Qwen، Mistral، Llama، DeepSeek
- **واجهة ويب جميلة** - للاختبار والمحادثة
- **إدارة مفاتيح API** - مع تتبع الاستخدام
- **استجابات متدفقة** - مثل ChatGPT

---

## المتطلبات

| المتطلب | الحد الأدنى | الموصى به |
|---------|-------------|-----------|
| المعالج | 4 núcleos | 8 núcleos |
| الذاكرة | 8 GB | 16 GB |
| التخزين | 20 GB | 50 GB |
| GPU | اختياري | NVIDIA مع 8GB VRAM |

---

## الخطوة 1: تثبيت Docker و Docker Compose

### على Ubuntu/Debian

```bash
# تحديث النظام
sudo apt update && sudo apt upgrade -y

# تثبيت المتطلبات الأساسية
sudo apt install -y apt-transport-https ca-certificates curl software-properties-common gnupg lsb-release

# إضافة مفتاح GPG الرسمي لـ Docker
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

# إضافة مستودع Docker
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# تثبيت Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# تفعيل Docker وتشغيله
sudo systemctl start docker
sudo systemctl enable docker

# إضافة المستخدم لمجموعة Docker (لتشغيل بدون sudo)
sudo usermod -aG docker $USER
newgrp docker

# التحقق من التثبيت
docker --version
docker compose version
```

### على CentOS/RHEL

```bash
# تثبيت Docker
sudo yum install -y yum-utils
sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
sudo yum install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# تفعيل Docker
sudo systemctl start docker
sudo systemctl enable docker

# إضافة المستخدم لمجموعة Docker
sudo usermod -aG docker $USER
newgrp docker
```

### على Windows (WSL2)

```bash
# تثبيت WSL2 أولاً من Microsoft Store
# ثم تثبيت Ubuntu من Microsoft Store

# تثبيت Docker Desktop مع دعم WSL2
# تحميل من: https://www.docker.com/products/docker-desktop/
```

---

## الخطوة 2: تنزيل المشروع

```bash
# إنشاء مجلد المشروع
mkdir -p ~/nexus-ai
cd ~/nexus-ai

# تنزيل الملفات (اختر طريقة واحدة)

# الطريقة 1: باستخدام git
git clone https://github.com/yourusername/ai-chat-platform.git .
# أو إذا لم يكن لديك git:
git clone https://github.com/yourusername/ai-chat-platform.git nexus-platform
cd nexus-platform

# الطريقة 2: تنزيل ملف ZIP
wget https://github.com/yourusername/ai-chat-platform/archive/main.zip
unzip main.zip
cd ai-chat-platform-main

# التحقق من الملفات
ls -la
```

---

## الخطوة 3: إعداد البيئة

```bash
# نسخ ملف البيئة
cp .env.example .env

# تعديل ملف البيئة
nano .env
```

### محتوى ملف .env للبيئة الإنتاجية:

```bash
# إعدادات Ollama
OLLAMA_BASE_URL=http://ollama:11434

# إعدادات قاعدة البيانات
DATABASE_PATH=/app/data/chat_platform.db

# إعدادات_RATE_LIMIT
RATE_LIMIT_REQUESTS=60

# إعدادات CORS - ضع اسم نطاقك هنا
CORS_ORIGINS=http://localhost:3000,http://your-domain.com,https://your-domain.com

# عنوان API للواجهة الأمامية
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### لنظام Linux المباشر (بدون Docker):

```bash
# تثبيت Python والتبعيات
sudo apt install -y python3.11 python3-pip python3-venv

# إنشاء بيئة افتراضية
python3 -m venv venv
source venv/bin/activate

# تثبيت التبعيات
cd backend
pip install -r requirements.txt

# تشغيل Ollama
curl -fsSL https://ollama.ai/install.sh | sh
sudo systemctl start ollama
```

---

## الخطوة 4: سحب نماذج الذكاء الاصطناعي

### نموذج Qwen 2.5 (3GB) - موصى به للاستخدام العام

```bash
# سحب النموذج
docker exec -it nexus-ollama ollama pull qwen2.5:3b

# أو للنموذج الأكبر (7GB)
docker exec -it nexus-ollama ollama pull qwen2.5:7b
```

### نموذج Mistral (4GB) - ممتاز للبرمجة

```bash
docker exec -it nexus-ollama ollama pull mistral:7b
docker exec -it nexus-ollama ollama pull openhermes:7b
```

### نموذج DeepSeek Coder (4GB) - متخصص في البرمجة

```bash
docker exec -it nexus-ollama ollama pull deepseek-coder:6.7b
docker exec -it nexus-ollama ollama pull deepseek-chat:7b
```

### نموذج Llama 3.1 (5GB) - متعدد المهام

```bash
docker exec -it nexus-ollama ollama pull llama3.1:8b
```

### سحب جميع النماذج الموصى بها

```bash
# إنشاء سكريبت للسحب
cat > ~/nexus-ai/pull-models.sh << 'EOF'
#!/bin/bash
echo "جاري سحب النماذج..."

docker exec -it nexus-ollama ollama pull qwen2.5:3b
echo "✓ Qwen 2.5 3B تم سحبه"

docker exec -it nexus-ollama ollama pull mistral:7b
echo "✓ Mistral 7B تم سحبه"

docker exec -it nexus-ollama ollama pull deepseek-coder:6.7b
echo "✓ DeepSeek Coder 6.7B تم سحبه"

echo "✓ تم سحب جميع النماذج بنجاح!"
EOF

chmod +x ~/nexus-ai/pull-models.sh
~/nexus-ai/pull-models.sh
```

### التحقق من النماذج المتاحة

```bash
docker exec -it nexus-ollama ollama list
```

---

## الخطوة 5: تشغيل المنصة

### الطريقة الأولى: استخدام Docker Compose (الطريقة الموصى بها)

```bash
# تشغيل جميع الخدمات
docker compose up -d

# عرض حالة الخدمات
docker compose ps

# عرض السجلات
docker compose logs -f

# إيقاف جميع الخدمات
docker compose down

# إيقاف مع حذف البيانات
docker compose down -v
```

### الطريقة الثانية: تشغيل يدوي (للتطوير)

```bash
# تشغيل Ollama
docker run -d \
  --name ollama \
  -p 11434:11434 \
  -v ollama_data:/root/.ollama \
  ollama/ollama:latest

# تشغيل Backend
cd ~/nexus-ai/backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload

# تشغيل Frontend (في نافذة جديدة)
cd ~/nexus-ai/frontend
npm run dev
```

### التحقق من تشغيل الخدمات

```bash
# فحص حالة Ollama
curl http://localhost:11434/api/version

# فحص حالة Backend
curl http://localhost:8000/health

# فحص حالة Frontend
curl http://localhost:3000
```

---

## الخطوة 6: إنشاء مفتاح API

### الطريقة الأولى: باستخدام cURL

```bash
# أولاً نحتاج لمفتاح مؤقت (نستخدم مفتاح وهمي للاستخدام الأول)
# أنشئ مفتاح من لوحة التحكم أو استخدم هذا الطلب:

# إنشاء مفتاح API جديد
curl -X POST http://localhost:8000/api/keys \
  -H "Content-Type: application/json" \
  -d '{"name": "my-production-key"}'

# سترى رد مثل:
# {"id":"abc123","name":"my-production-key","key":"nak_xxxxxxxxxxxxx","prefix":"nak_xxxx","created_at":"2024-01-01T00:00:00"}

# ⚠️ انسخ المفتاح الآن! لن يظهر مرة أخرى!
```

### الطريقة الثانية: من لوحة التحكم

```bash
# افتح المتصفح
xdg-open http://localhost:3000/dashboard

# انقر على "Generate API Key"
# أدخل اسم المفتاح
# انسخ المفتاح واحفظه في مكان آمن
```

### قائمة مفاتيح API

```bash
curl http://localhost:8000/api/keys \
  -H "Authorization: Bearer YOUR_API_KEY"
```

---

## اختبار API مباشر

### اختبار بسيط

```bash
# استبدال YOUR_API_KEY بالمفتاح الذي أنشأته
export API_KEY="nak_xxxxxxxxxxxxxxxxxxxx"

# اختبار بسيط
curl http://localhost:8000/health

# جلب النماذج المتاحة
curl http://localhost:8000/v1/models \
  -H "Authorization: Bearer $API_KEY"
```

### اختبار الدردشة

```bash
# طلب دردشة بسيط
curl -X POST http://localhost:8000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{
    "model": "qwen2.5:3b",
    "messages": [
      {"role": "system", "content": "أنت مساعد ذكي يتحدث العربية"},
      {"role": "user", "content": "من أنت؟"}
    ],
    "temperature": 0.7
  }'
```

### اختبار مع الاستجابة المتدفقة

```bash
# طلب مع التدفق
curl -X POST http://localhost:8000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d '{
    "model": "qwen2.5:3b",
    "messages": [
      {"role": "user", "content": "اكتب قصيدة قصيرة"}
    ],
    "stream": true
  }'
```

### مثال Python

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://YOUR_SERVER_IP:8000/v1",
    api_key="nak_xxxxxxxxxxxxxxxxxxxx"
)

response = client.chat.completions.create(
    model="qwen2.5:3b",
    messages=[
        {"role": "system", "content": "أنت مساعد ذكي"},
        {"role": "user", "content": "مرحباً"}
    ]
)

print(response.choices[0].message.content)
```

### مثال JavaScript

```javascript
const response = await fetch('http://YOUR_SERVER_IP:8000/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer nak_xxxxxxxxxxxxxxxxxxxx'
  },
  body: JSON.stringify({
    model: 'qwen2.5:3b',
    messages: [
      { role: 'system', content: 'أنت مساعد ذكي' },
      { role: 'user', content: 'مرحباً' }
    ]
  })
});

const data = await response.json();
console.log(data.choices[0].message.content);
```

---

## نشر على سحابة مجانية

### الخيار 1: Railway (سهل جداً)

```bash
# 1. ارفع الكود لجيت هاب
git add .
git commit -m "Initial commit"
git push origin main

# 2. اذهب لـ https://railway.app
# 3. انقر "New Project"
# 4. اختر "Deploy from GitHub"
# 5. اختر المستودع
# 6. أضف المتغيرات:
#    - NEXT_PUBLIC_API_URL: https://your-app.railway.app
#    - CORS_ORIGINS: https://your-app.railway.app
# 7. انقر "Deploy"
```

### الخيار 2: DigitalOcean App Platform

```bash
# 1. ارفع الكود لجيت هاب
git add .
git commit -m "Initial commit"
git push origin main

# 2. اذهب لـ https://cloud.digitalocean.com
# 3. انقر "Create" > "Apps"
# 4. اختر GitHub
# 5. اختر المستودع
# 6. اختر خطة Basic
# 7. انقر "Launch App"
```

### الخيار 3: Hetzner Cloud (رخيص جداً)

```bash
# 1. أنشئ VPS من https://hetzner.cloud
#    - اختر: CPX31 (حوالي 6$/شهر)
#    - نظام: Ubuntu 22.04

# 2. الاتصال بالخادم
ssh root@YOUR_SERVER_IP

# 3. تثبيت Docker
apt update
apt install -y docker docker-compose

# 4. تنزيل المشروع
git clone https://github.com/yourusername/ai-chat-platform.git
cd ai-chat-platform

# 5. تعديل docker-compose.yml
nano docker-compose.yml
# غير المنافذ حسب الحاجة

# 6. تشغيل المنصة
docker compose up -d

# 7. سحب النماذج
docker exec -it nexus-ollama ollama pull qwen2.5:3b

# 8. إعداد Nginx كـ Reverse Proxy
apt install -y nginx certbot python3-certbot-nginx

cat > /etc/nginx/sites-available/nexus << 'EOF'
server {
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
    }
    
    location /api/ {
        proxy_pass http://localhost:8000;
    }
    
    location /v1/ {
        proxy_pass http://localhost:8000;
    }
}
EOF

ln -s /etc/nginx/sites-available/nexus /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx

# 9. إضافة SSL (HTTPS)
certbot --nginx -d your-domain.com
```

### الخيار 4: Oracle Cloud Always Free

```bash
# 1. أنشئ حساب مجاني من https://cloud.oracle.com
# 2. أنشئ Always Free VM
# 3. افتح المنافذ: 80, 443, 3000, 8000, 11434

# 4. الاتصال بالخادم
ssh ubuntu@YOUR_SERVER_IP

# 5. تثبيت Docker
sudo apt update
sudo apt install -y docker.io docker-compose
sudo usermod -aG docker ubuntu
newgrp docker

# 6. تنزيل وتشغيل
git clone https://github.com/yourusername/ai-chat-platform.git
cd ai-chat-platform
docker compose up -d
```

### إعداد النطاق و HTTPS

```bash
# تثبيت Nginx
sudo apt install -y nginx

# إنشاء ملف التكوين
sudo cat > /etc/nginx/sites-available/nexus-ai << 'EOF'
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # الواجهة الأمامية
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # OpenAI Compatible API
    location /v1/ {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Ollama
    location /ollama/ {
        proxy_pass http://localhost:11434/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
EOF

# تفعيل التكوين
sudo ln -s /etc/nginx/sites-available/nexus-ai /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

# إضافة HTTPS مع Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

---

## استكشاف الأخطاء وإصلاحها

### خطأ: Docker غير مثبت

```bash
# التحقق
docker --version

# إذا لم يكن موجوداً، ثبته
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker
```

### خطأ: المنفذ محجول

```bash
# معرفة البرنامج الذي يستخدم المنفذ
sudo lsof -i :8000
sudo lsof -i :3000
sudo lsof -i :11434

# إيقاف البرنامج
sudo kill PID_NUMBER

# أو تغيير المنفذ في docker-compose.yml
```

### خطأ: Ollama لا يستجيب

```bash
# فحص حالة Ollama
docker logs nexus-ollama

# إعادة تشغيل Ollama
docker restart nexus-ollama

# فحص الاتصال
curl http://localhost:11434/api/version
```

### خطأ: 401 Unauthorized

```bash
# تحقق من صحة المفتاح
export API_KEY="nak_xxxxxxxxxxxxx"
curl http://localhost:8000/health \
  -H "Authorization: Bearer $API_KEY"

# أنشئ مفتاح جديد إذا لزم الأمر
curl -X POST http://localhost:8000/api/keys \
  -H "Content-Type: application/json" \
  -d '{"name": "new-key"}'
```

### خطأ: معدل الطلبات exceeded

```bash
# انتظر 60 ثانية أو
# معدل الحد الأقصى: 60 طلب/دقيقة

# يمكنك زيادة الحد في ملف .env
# RATE_LIMIT_REQUESTS=120
# ثم إعادة تشغيل الخدمات
docker compose restart backend
```

### بطء الاستجابة

```bash
# فحص موارد النظام
docker stats

# فحص الذاكرة المتاحة
free -h

# إذا كان النظام بطيئاً، استخدم نموذجاً أصغر
docker exec -it nexus-ollama ollama pull qwen2.5:1.5b
```

### فحص جميع الخدمات

```bash
# سكريبت الفحص الشامل
cat > ~/nexus-ai/check-status.sh << 'EOF'
#!/bin/bash
echo "=== فحص حالة المنصة ==="
echo ""
echo "1. فحص Docker:"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

echo "2. فحص Ollama:"
curl -s http://localhost:11434/api/version && echo ""
echo ""

echo "3. فحص Backend:"
curl -s http://localhost:8000/health
echo ""
echo ""

echo "4. فحص Frontend:"
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000
echo " (200 = OK)"
echo ""

echo "5. النماذج المتاحة:"
docker exec -it nexus-ollama ollama list
echo ""

echo "=== انتهى الفحص ==="
EOF

chmod +x ~/nexus-ai/check-status.sh
~/nexus-ai/check-status.sh
```

---

## الوصول للـ API العام

### بعد النشر، سيكون الوصول كالتالي:

| الخدمة | العنوان المحلي | العنوان العام |
|--------|---------------|---------------|
| Frontend | http://localhost:3000 | http://your-domain.com |
| API Base | http://localhost:8000 | http://your-domain.com/v1 |
| Chat Completions | http://localhost:8000/v1/chat/completions | http://your-domain.com/v1/chat/completions |
| API Keys | http://localhost:8000/api/keys | http://your-domain.com/api/keys |
| Health | http://localhost:8000/health | http://your-domain.com/health |

### مثال الوصول العام:

```bash
# استبدل YOUR_DOMAIN بعنوانك
export DOMAIN="your-domain.com"
export API_KEY="nak_xxxxxxxxxxxxx"

# طلب دردشة
curl -X POST "http://${DOMAIN}/v1/chat/completions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${API_KEY}" \
  -d '{
    "model": "qwen2.5:3b",
    "messages": [
      {"role": "user", "content": "أخبرني عن نفسك"}
    ]
  }'
```

---

## نسخ احتياطي واستعادة

### إنشاء نسخة احتياطية

```bash
# نسخ قاعدة البيانات
docker cp nexus-backend:/app/data/chat_platform.db ~/nexus-ai/backup/

# نسخ مجلد النماذج
docker cp nexus-ollama:/root/.ollama ~/nexus-ai/backup/ollama-models/

# الضغط
cd ~/nexus-ai/backup
tar -czvf nexus-backup-$(date +%Y%m%d).tar.gz chat_platform.db ollama-models/
```

### استعادة من نسخة احتياطية

```bash
# استخراج الملفات
cd ~/nexus-ai/backup
tar -xzvf nexus-backup-20240101.tar.gz

# استعادة قاعدة البيانات
docker cp chat_platform.db nexus-backend:/app/data/chat_platform.db

# إعادة تشغيل
docker compose restart backend
```

---

## سكربت النشر الكامل

```bash
#!/bin/bash
# سكربت النشر الكامل - LocalAI Nexus

set -e

echo "==================================="
echo "  LocalAI Nexus - النشر الكامل"
echo "==================================="
echo ""

# ألوان
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# دالة للطباعة الملونة
print_status() {
    echo -e "${GREEN}[✓]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[!]${NC} $1"
}

# 1. التحقق من Docker
echo "1. التحقق من Docker..."
if command -v docker &> /dev/null; then
    print_status "Docker مثبت"
    docker --version
else
    print_warning "Docker غير مثبت. جاري التثبيت..."
    curl -fsSL https://get.docker.com | sh
    sudo usermod -aG docker $USER
fi
echo ""

# 2. إنشاء المجلدات
echo "2. إنشاء هيكل المشروع..."
mkdir -p ~/nexus-ai/{backend,frontend,data}
print_status "تم إنشاء المجلدات"
echo ""

# 3. تنزيل المشروع
echo "3. تنزيل المشروع..."
if [ ! -f "docker-compose.yml" ]; then
    print_warning "جاري تنزيل الملفات..."
    git clone https://github.com/yourusername/ai-chat-platform.git ~/nexus-ai
    cd ~/nexus-ai
else
    print_status "الملفات موجودة"
fi
echo ""

# 4. تشغيل الخدمات
echo "4. تشغيل الخدمات..."
cd ~/nexus-ai
docker compose up -d --build
print_status "تم تشغيل الخدمات"
echo ""

# 5. انتظار Ollama
echo "5. انتظار تحميل Ollama..."
sleep 10
print_status "Ollama جاهز"
echo ""

# 6. سحب النماذج
echo "6. سحب النماذج..."
docker exec -it nexus-ollama ollama pull qwen2.5:3b
print_status "تم سحب النموذج"
echo ""

# 7. إنشاء مفتاح API
echo "7. إنشاء مفتاح API..."
# إنشاء مفتاح مؤقت
TEMP_KEY=$(curl -s -X POST http://localhost:8000/api/keys \
  -H "Content-Type: application/json" \
  -d '{"name": "production-key"}' | grep -o '"key":"[^"]*"' | cut -d'"' -f4)

if [ -n "$TEMP_KEY" ]; then
    print_status "تم إنشاء مفتاح API: $TEMP_KEY"
    echo ""
    echo "⚠️  هام: انسخ المفتاح واحفظه في مكان آمن!"
    echo "⚠️  لن يظهر هذا المفتاح مرة أخرى!"
else
    print_warning "تعذر إنشاء المفتاح. أنشئه يدوياً من لوحة التحكم"
fi
echo ""

# 8. فحص الحالة
echo "8. فحص الحالة النهائية..."
echo ""
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

# 9. معلومات الوصول
echo "==================================="
echo "  اكتمل النشر بنجاح!"
echo "==================================="
echo ""
echo "روابط الوصول:"
echo "  - الواجهة الأمامية: http://localhost:3000"
echo "  - وثائق API:       http://localhost:8000/docs"
echo "  - API الأساسي:     http://localhost:8000"
echo ""
echo "للاختبار:"
echo "  curl http://localhost:8000/health"
echo ""
echo "للإيقاف:"
echo "  cd ~/nexus-ai && docker compose down"
echo ""
```

---

## الدعم والمساعدة

- **الوثائق الكاملة:** http://your-server:8000/docs
- **حالة API:** http://your-server:8000/health
- **واجهة المستخدم:** http://your-server:3000

---

**نشر ناجح! 🎉**
