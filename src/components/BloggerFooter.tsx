import React from 'react';
import { Rss } from 'lucide-react';
import { BloggerBIcon } from './BloggerIcons';

interface BloggerFooterProps {
  onOpenPrivacy?: () => void;
}

export const BloggerFooter: React.FC<BloggerFooterProps> = ({
  onOpenPrivacy
}) => {
  return (
    <footer className="mainF w-full bg-[#1e1e1e] border-0 select-none text-xs text-[#989b9f]">
      <div className="fotC w-full py-10 sm:py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-[25px]">
          
          {/* Blogger Plus UI 1:1 Footer (.fotN: %35 + %21.66 + %21.66 + %21.66) */}
          <div className="fotN flex flex-wrap -mx-4 items-start">
            
            {/* 1. Kolon: Logo & Marka Kartı (.abtU - negronn.xml 1:1 %35 Genişlik) */}
            <div className="w-full lg:w-[35%] px-4 mb-8 lg:mb-0 space-y-4">
              {/* Profil & Başlık */}
              <div className="flex items-center gap-3.5">
                <img
                  src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjuF5-IgFBevlNcBbXMSdl7Egn34HcWcPccvcujWL1XU0r_22ZPQIFUySo7l_YmmIwpzmkppKZUPJVAl0ipZ-HHB4LyzCQgq39Ii7PPcvvcTbBWkPa2Z2_fYvD57BQrq9yNckevGtzc79XFgbfi9QZQ9wKVIJfVA1R3cmj98A4Ce9jxeDU4R4lvggThYP4/s150/minimize%20nsw.png"
                  alt="NSW Logo"
                  className="w-14 h-14 rounded-[12px] object-cover shadow-md shrink-0"
                />
                <div className="space-y-1">
                  <h3 className="text-white font-bold text-base tracking-wider uppercase leading-none">
                    NEGRONN
                  </h3>
                  <a
                    href="https://www.blogger.com/followers/follow/1915278968279215939?hl=tr"
                    target="_blank"
                    rel="nofollow noreferrer noopener"
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/60 hover:bg-black/80 border border-white/10 text-white text-[11px] font-semibold tracking-wider transition-colors shadow-sm"
                    title="Blogger Takip Et: SHOW"
                  >
                    <BloggerBIcon className="w-3 h-3 text-white fill-current" />
                    <span>SHOW</span>
                  </a>
                </div>
              </div>

              {/* Sosyal Alt Bağlantılar: Youtube / Whatsapp / Haritalar (.sL) */}
              <div className="flex items-center gap-2 text-xs text-[#989b9f]">
                <a
                  href="https://www.youtube.com/@ngronn/post"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Youtube
                </a>
                <span className="text-[#52525b]">/</span>
                <a
                  href="https://www.wa.me/+905446412904"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Whatsapp
                </a>
                <span className="text-[#52525b]">/</span>
                <a
                  href="https://asgardia.space/en/social/users/1166609"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Haritalar
                </a>
              </div>

              {/* RSS Feed Bağlantısı (GitHub Native Atom / RSS Akışı) */}
              <div className="pt-1">
                <a
                  href="https://script.google.com/macros/s/AKfycbyaUSFxtkX8oUuB5OksKBqPIarPwpV_DRiCvpyElHYUG3m-l1Rv1vw_GTsIjYt4vJ5V/exec?source=ali"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#989b9f] hover:text-[var(--linkC,#9aa0a6)] transition-colors"
                  title="Feed"
                >
                  <Rss className="w-3.5 h-3.5" />
                  <span>Feed</span>
                </a>
              </div>
            </div>

            {/* 2. Kolon: Forum (.LinkList22 - negronn.xml 1:1 %21.66 Genişlik) */}
            <div className="w-full sm:w-1/3 lg:w-[21.666%] px-4 mb-6 lg:mb-0 space-y-3">
              <h4 className="text-white font-bold text-sm tracking-wide">
                Forum
              </h4>
              <ul className="space-y-2 text-[#9ca3af]">
                <li>
                  {onOpenPrivacy ? (
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                    >
                      <span className="text-[#71717a]">–</span>
                      <span>Hakkında</span>
                    </button>
                  ) : (
                    <a
                      href="https://negronshow.blogspot.com/p/hakknda.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors flex items-center gap-1.5"
                    >
                      <span className="text-[#71717a]">–</span>
                      <span>Hakkında</span>
                    </a>
                  )}
                </li>
                <li>
                  <a
                    href="https://github.com/Aleyulala/saved/discussions/?pli=1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-[#71717a]">–</span>
                    <span>İstekler</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://matrix.to/#/#negronn-show:matrix.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-[#71717a]">–</span>
                    <span>Topluluk</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* 3. Kolon: Servis (.LinkList23 - negronn.xml 1:1 %21.66 Genişlik) */}
            <div className="w-full sm:w-1/3 lg:w-[21.666%] px-4 mb-6 lg:mb-0 space-y-3">
              <h4 className="text-white font-bold text-sm tracking-wide">
                Servis
              </h4>
              <ul className="space-y-2 text-[#9ca3af]">
                <li>
                  <a
                    href="https://negronshow.blogspot.com/p/muhabbet.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-[#71717a]">–</span>
                    <span>Öneriler</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://negronshow.blogspot.com/search"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-[#71717a]">–</span>
                    <span>İçerikler</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://classroom.google.com/c/ODg5NDgxOTk3NTUx?cjc=3jmlj4w2"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-[#71717a]">–</span>
                    <span>Döküman</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* 4. Kolon: Ödeme (.LinkList24 - negronn.xml 1:1 %21.66 Genişlik) */}
            <div className="w-full sm:w-1/3 lg:w-[21.666%] px-4 mb-6 lg:mb-0 space-y-3">
              <h4 className="text-white font-bold text-sm tracking-wide">
                Ödeme
              </h4>
              <ul className="space-y-2 text-[#9ca3af]">
                <li>
                  <a
                    href="https://negronshow.blogspot.com/p/odeme.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-[#71717a]">–</span>
                    <span>Bağışlar</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/in/ali-yildiz-5531a5285/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-[#71717a]">–</span>
                    <span>LinkedIn</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://minepi.com/?u=Aleyyulala"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span className="text-[#71717a]">–</span>
                    <span>Cüzdan</span>
                  </a>
                </li>
              </ul>
            </div>

          </div>

        </div>
      </div>
    </footer>
  );
};
