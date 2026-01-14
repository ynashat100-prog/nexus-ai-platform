# 🚀 دليل النشر التلقائي - Nexus AI Platform

تم إعداد المشروع للنشر المجاني والدائم على **Render** (Backend) و **Vercel** (Frontend).

---

## 📋 الخطوات المطلوبة:

### 1️⃣ نشر Backend على Render

#### الطريقة الأولى: النشر التلقائي (الأسهل)
1. اذهب إلى: https://render.com/
2. سجل دخول أو أنشئ حساب مجاني
3. اضغط على **"New +"** → **"Blueprint"**
4. اختر **"Connect GitHub"** وحدد المستودع: `nexus-ai-platform`
5. سيتم اكتشاف ملف `render.yaml` تلقائياً
6. اضغط **"Apply"** وانتظر اكتمال النشر (5-10 دقائق)

#### الطريقة الثانية: النشر اليدوي
1. اذهب إلى: https://render.com/
2. اضغط **"New +"** → **"Web Service"**
3. اختر المستودع: `nexus-ai-platform`
4. املأ البيانات:
   - **Name:** `nexus-ai-backend`
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. أضف متغيرات البيئة:
   - `DATABASE_PATH` = `/opt/render/project/data/chat_platform.db`
   - `SECRET_KEY` = (أي نص عشوائي طويل)
   - `CORS_ORIGINS` = `*`
6. اضغط **"Create Web Service"**

**رابط Backend بعد النشر:**
```
https://nexus-ai-backend.onrender.com
```

---

### 2️⃣ نشر Frontend على Vercel

1. اذهب إلى: https://vercel.com/
2. سجل دخول أو أنشئ حساب مجاني
3. اضغط **"Add New..."** → **"Project"**
4. اختر المستودع: `nexus-ai-platform`
5. في **"Configure Project"**:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Next.js`
   - **Build Command:** `pnpm install && pnpm build`
   - **Output Directory:** `.next`
6. أضف متغير البيئة:
   - **Key:** `NEXT_PUBLIC_API_URL`
   - **Value:** `https://nexus-ai-backend.onrender.com` (رابط Backend من الخطوة 1)
7. اضغط **"Deploy"**

**رابط Frontend بعد النشر:**
```
https://nexus-ai-platform.vercel.app
```

---

## ✅ بعد النشر:

### اختبار المشروع:
1. افتح رابط Frontend
2. اذهب إلى `/dashboard`
3. أنشئ مفتاح API جديد
4. جرب المحادثة في `/playground`

### الروابط المهمة:
- **Frontend:** https://nexus-ai-platform.vercel.app
- **Backend API:** https://nexus-ai-backend.onrender.com
- **API Docs:** https://nexus-ai-backend.onrender.com/docs
- **GitHub:** https://github.com/ynashat100-prog/nexus-ai-platform

---

## 🔄 التحديثات التلقائية:

كلما قمت بعمل `git push` إلى المستودع على GitHub:
- ✅ Render سيعيد نشر Backend تلقائياً
- ✅ Vercel سيعيد نشر Frontend تلقائياً

---

## 💡 ملاحظات:

### Render (الخطة المجانية):
- ⚠️ الخدمة تدخل في وضع السكون بعد 15 دقيقة من عدم الاستخدام
- ⏱️ أول طلب بعد السكون قد يستغرق 30-60 ثانية
- 💾 مساحة تخزين: 1GB مجاناً
- 🕐 ساعات مجانية: 750 ساعة/شهر

### Vercel (الخطة المجانية):
- ✅ لا يوجد وضع سكون
- ⚡ سريع جداً (CDN عالمي)
- 🔢 100GB Bandwidth شهرياً
- ✅ SSL تلقائي

---

## 🆘 المساعدة:

إذا واجهت أي مشاكل:
1. تحقق من السجلات (Logs) في لوحة تحكم Render/Vercel
2. تأكد من أن متغيرات البيئة صحيحة
3. تأكد من أن رابط Backend صحيح في Frontend

---

**المشروع جاهز للنشر! 🎉**
