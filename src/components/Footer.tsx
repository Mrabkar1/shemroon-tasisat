import React from "react";
import { Phone, MapPin, Mail, Award, FileCheck } from "lucide-react";

interface FooterProps {
  setCurrentTab: (tab: string) => void;
}

export default function Footer({ setCurrentTab }: FooterProps) {
  return (
    <footer className="bg-[#112532] text-slate-300 border-t border-slate-700/70 pt-12 pb-28 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-10">
          {/* Company Bio */}
          <div className="lg:col-span-1 space-y-4 min-w-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#F4B044]/30 bg-[#0E1E29] shrink-0">
                <img
                  src="/src/assets/images/behafarin_hvac_logo_1786451713445.jpg"
                  alt="لوگوی شمرون تاسیسات"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="text-lg font-extrabold text-white">
                شمرون <span className="text-[#F4B044]">تاسیسات</span>
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              تأمین، نصب و پشتیبانی تخصصی سیستم‌های تهویه مطبوع خانگی و ویلایی؛ شامل مینی‌چیلرهای اینورتر، پکیج‌های چگالشی، زنت کوپل مستقیم، فن‌کویل و گرمایش از کف با ضمانت‌نامه کتبی.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3.5 min-w-0">
            <h4 className="text-sm font-bold text-white pb-1.5 border-b border-slate-700/80">
              دسترسی سریع
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button type="button" onClick={() => setCurrentTab("home")} className="hover:text-[#F4B044] transition-colors cursor-pointer">
                  صفحه نخست
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setCurrentTab("store")} className="hover:text-[#F4B044] transition-colors cursor-pointer">
                  فروشگاه تجهیزات خانگی
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setCurrentTab("maintenance")} className="hover:text-[#F4B044] transition-colors text-[#F4B044] font-semibold cursor-pointer">
                  تعمیر و نگهداری تخصصی (PM)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setCurrentTab("services")} className="hover:text-[#F4B044] transition-colors cursor-pointer">
                  درخواست سرویسکار در محل
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setCurrentTab("calculator")} className="hover:text-[#F4B044] transition-colors cursor-pointer">
                  محاسبه‌گر ظرفیت پکیج و چیلر
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setCurrentTab("education")} className="hover:text-[#F4B044] transition-colors cursor-pointer">
                  آکادمی و آموزش‌های فنی
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setCurrentTab("faq")} className="hover:text-[#F4B044] transition-colors cursor-pointer">
                  سوالات متداول، نصب و گارانتی
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setCurrentTab("cart")} className="hover:text-[#F4B044] transition-colors cursor-pointer">
                  سبد خرید و پیش‌فاکتور
                </button>
              </li>
            </ul>
          </div>

          {/* Services Portfolio */}
          <div className="space-y-3.5 min-w-0">
            <h4 className="text-sm font-bold text-white pb-1.5 border-b border-slate-700/80">
              خدمات مهندسی
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>سرویس دوره‌ای پکیج دیواری، زنت و اسپلیت</li>
              <li>نصب مینی‌چیلر و فن‌کویل فوق‌باریک</li>
              <li>اجرای سیستم‌های گرمایش از کف</li>
              <li>نصب سختی‌گیر و تصفیه آب ساختمان</li>
              <li>هوشمندسازی دما با ترموستات وای‌فای</li>
            </ul>
          </div>

          {/* Corporate Contact Info */}
          <div className="space-y-3.5 min-w-0">
            <h4 className="text-sm font-bold text-white pb-1.5 border-b border-slate-700/80">
              دفتر مرکزی و هماهنگی
            </h4>
            <ul className="space-y-3 text-xs min-w-0">
              <li className="flex items-start gap-2.5 min-w-0">
                <MapPin className="w-4 h-4 text-[#F4B044] shrink-0 mt-0.5" />
                <span className="text-slate-300 leading-normal min-w-0 break-words">
                  حسین‌آباد، نبش خیابان افتخاریان، شرکت شمرون تاسیسات
                </span>
              </li>
              <li className="flex items-center gap-2.5 min-w-0">
                <Phone className="w-4 h-4 text-[#F4B044] shrink-0" />
                <a href="tel:02128424135" className="font-mono text-slate-100 hover:text-[#F4B044] transition-colors min-w-0 break-words">
                  ۰۲۱-۲۸۴۲۴۱۳۵ (۱۰ خط ویژه مستقیم)
                </a>
              </li>
              <li className="flex items-center gap-2.5 min-w-0">
                <Mail className="w-4 h-4 text-[#F4B044] shrink-0" />
                <span className="font-mono text-slate-300 min-w-0 break-all">
                  info@shemrontasisat.com
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Credentials & Working Hours */}
        <div className="border-t border-slate-700/70 py-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="flex flex-wrap gap-6 justify-center lg:justify-start">
            <div className="flex items-center gap-2.5">
              <Award className="w-5 h-5 text-[#F4B044] shrink-0" />
              <div className="text-right">
                <span className="text-[11px] text-slate-400 block">عضو رسمی</span>
                <span className="text-xs text-slate-100 font-semibold">اتحادیه تاسیسات تهران</span>
              </div>
            </div>
            <div className="w-px h-8 bg-slate-700 hidden sm:block" aria-hidden="true" />
            <div className="flex items-center gap-2.5">
              <FileCheck className="w-5 h-5 text-[#E0680E] shrink-0" />
              <div className="text-right">
                <span className="text-[11px] text-slate-400 block">مجوز فعالیت تخصصی</span>
                <span className="text-xs text-slate-100 font-semibold">تاییدیه نظام مهندسی کشور</span>
              </div>
            </div>
          </div>

          <div className="text-center lg:text-left text-xs text-slate-300 leading-relaxed">
            ساعات کاری: شنبه تا چهارشنبه ۸:۰۰ الی ۱۸:۰۰ | پنجشنبه ۸:۰۰ الی ۱۳:۰۰
            <br />
            پشتیبانی اضطراری شمرون تاسیسات به‌صورت شبانه‌روزی در ایام تعطیل فعال است.
          </div>
        </div>

        {/* Copyright & Attribution */}
        <div className="border-t border-slate-700/70 pt-5 flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] text-slate-300">
          <div className="text-center md:text-right">
            حقوق مادی و معنوی این سامانه متعلق به مجموعه شمرون تاسیسات می‌باشد.
          </div>
          <div className="flex items-center gap-1.5 text-slate-300">
            <span>طراحی شده توسط</span>
            <span className="text-xs font-bold text-white">
              شرکت مدیریت دارایی راسا
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
