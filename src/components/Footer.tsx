import React from "react";
import { Phone, MapPin, Mail, Award, FileCheck } from "lucide-react";

interface FooterProps {
  setCurrentTab: (tab: string) => void;
}

export default function Footer({ setCurrentTab }: FooterProps) {
  return (
    <footer className="bg-[#112532] text-slate-300 border-t border-[#88A5B7]/20 pt-12 sm:pt-16 pb-28 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-12">
          
          {/* Company Bio */}
          <div className="lg:col-span-1 space-y-4 min-w-0">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl overflow-hidden shadow-sm border border-[#F4B044]/30 bg-[#112532] shrink-0">
                <img 
                  src="/src/assets/images/behafarin_hvac_logo_1786451713445.jpg" 
                  alt="لوگوی شمرون تاسیسات" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="text-lg font-bold text-white">
                مجموعه <span className="text-[#F4B044] font-extrabold">شمرون تاسیسات</span>
              </span>
            </div>
            <p className="text-xs text-[#88A5B7] leading-relaxed font-light">
              مجموعه تخصصی شمرون تاسیسات، ارائه دهنده خدمات مشاوره، فروش، نصب و پشتیبانی پکیج‌های دیواری، مینی‌چیلرهای بی‌صدا، فن‌کویل، ترموستات‌های وای‌فای و گرمایش از کف برای منازل و ویلاها با ضمانت کتبی.
            </p>
            
          </div>

          {/* Quick Links */}
          <div className="space-y-4 min-w-0">
            <h4 className="text-sm font-bold text-white border-r-2 border-[#E0680E] pr-2.5">دسترسی سریع</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => setCurrentTab("home")} className="hover:text-[#F4B044] transition-colors">
                  صفحه نخست
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab("education")} className="hover:text-[#F4B044] transition-colors">
                  آموزش و آکادمی تخصصی
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab("store")} className="hover:text-[#F4B044] transition-colors">
                  فروشگاه تجهیزات خانگی
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab("maintenance")} className="hover:text-[#F4B044] transition-colors text-[#F4B044] font-bold">
                  تعمیر و نگهداری تخصصی زنت و چیلر (PM)
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab("services")} className="hover:text-[#F4B044] transition-colors">
                  درخواست سرویسکار در محل
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab("calculator")} className="hover:text-[#F4B044] transition-colors cursor-pointer">
                  محاسبه‌گر ظرفیت پکیج و چیلر
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab("faq")} className="hover:text-[#F4B044] transition-colors cursor-pointer">
                  سوالات متداول، نصب و گارانتی
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab("cart")} className="hover:text-[#F4B044] transition-colors cursor-pointer">
                  سبد خرید و فاکتور
                </button>
              </li>
            </ul>
          </div>

          {/* Services Portfolio */}
          <div className="space-y-4 min-w-0">
            <h4 className="text-sm font-bold text-white border-r-2 border-[#E0680E] pr-2.5">خدمات خانگی</h4>
            <ul className="space-y-2.5 text-xs text-[#88A5B7]">
              <li>سرویس دوره‌ای پکیج دیواری و اسپلیت</li>
              <li>نصب مینی‌چیلر و فن‌کویل بی‌صدا</li>
              <li>اجرای سیستم‌های گرمایش از کف</li>
              <li>نصب سختی‌گیر و تصفیه آب ساختمان</li>
              <li>هوشمندسازی دما با ترموستات وای‌فای</li>
            </ul>
          </div>

          {/* Corporate Contact Info */}
          <div className="space-y-4 min-w-0">
            <h4 className="text-sm font-bold text-white border-r-2 border-[#E0680E] pr-2.5">دفتر مرکزی و هماهنگی</h4>
            <ul className="space-y-3.5 text-xs min-w-0">
              <li className="flex items-start gap-2.5 min-w-0">
                <MapPin className="w-4.5 h-4.5 text-[#F4B044] shrink-0 mt-0.5" />
                <span className="text-[#88A5B7] leading-normal min-w-0 break-words">
                  حسین‌آباد، نبش خیابان افتخاریان، شرکت شمرون تاسیسات
                </span>
              </li>
              <li className="flex items-center gap-2.5 min-w-0">
                <Phone className="w-4.5 h-4.5 text-[#F4B044] shrink-0" />
                <a href="tel:02128424135" className="font-mono text-slate-200 hover:text-[#F4B044] transition-colors min-w-0 break-words">021-28424135 (۱۰ خط ویژه مستقیم)</a>
              </li>
              <li className="flex items-center gap-2.5 min-w-0">
                <Mail className="w-4.5 h-4.5 text-[#F4B044] shrink-0" />
                <span className="font-mono text-[#88A5B7] min-w-0 break-all">info@shemrontasisat.com</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Dynamic Credentials & Badges (Persian Trust Badges) */}
        <div className="border-t border-[#88A5B7]/20 py-8 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
            {/* Trust badge 1 */}
            <div className="flex items-center space-x-reverse space-x-2 bg-[#183142] px-3.5 py-2 rounded-xl border border-[#88A5B7]/20">
              <Award className="w-8 h-8 text-[#F4B044] shrink-0" />
              <div className="text-right">
                <span className="text-[10px] text-[#88A5B7] block">عضو رسمی</span>
                <span className="text-[11px] text-slate-200 block font-semibold">اتحادیه تاسیسات تهران</span>
              </div>
            </div>
            {/* Trust badge 2 */}
            <div className="flex items-center space-x-reverse space-x-2 bg-[#183142] px-3.5 py-2 rounded-xl border border-[#88A5B7]/20">
              <FileCheck className="w-8 h-8 text-[#E0680E] shrink-0" />
              <div className="text-right">
                <span className="text-[10px] text-[#88A5B7] block">مجوز فعالیت علمی</span>
                <span className="text-[11px] text-slate-200 block font-semibold">تاییدیه نظام مهندسی کشور</span>
              </div>
            </div>
          </div>

          <div className="text-center lg:text-left text-xs text-[#88A5B7] font-light leading-relaxed">
            ساعات کاری بخش مهندسی و فروشگاه: شنبه تا چهارشنبه 8:00 الی 18:00 | پنجشنبه 8:00 الی 13:00<br />
            (تیم‌های اورژانس و پشتیبانی فنی شمرون تاسیسات به صورت 24 ساعته در ایام تعطیل در دسترس هستند)
          </div>

        </div>

        {/* Copywrite bar */}
        <div className="border-t border-[#88A5B7]/20 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] text-[#88A5B7] font-light">
          <div className="text-center md:text-right">
            حقوق مادی و معنوی این سامانه متعلق به مجموعه شمرون تاسیسات می‌باشد. طراحی و ارتقای فنی مهندسی 2026.
          </div>
          <div className="flex items-center gap-2 bg-[#183142] px-3 py-1.5 rounded-lg border border-[#88A5B7]/20">
            <span className="text-[10px] text-[#88A5B7]">تحت نظارت و مدیریت دارایی:</span>
            <span className="text-xs font-bold text-slate-200 hover:text-[#F4B044] transition-all duration-200">
              شرکت مدیریت دارایی راسا
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
}
