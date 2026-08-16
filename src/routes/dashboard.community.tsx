import { useAuth } from "@/context/AuthContext";
import { ExternalLink, Youtube, Instagram, Twitter, Music2, MessageCircle } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/community")({
  component: DashboardCommunity,
});

const socialLinks = [
  {
    platform: "YouTube",
    handle: "@Muaishaq",
    url: "https://youtube.com/@Muaishaq",
    icon: Youtube,
    color: "#FF0000",
    description: "Trading tips, coding tutorials, and academy updates",
    forAll: true,
  },
  {
    platform: "Instagram (Personal)",
    handle: "@Muaishaq",
    url: "https://instagram.com/Muaishaq",
    icon: Instagram,
    color: "#E1306C",
    description: "Personal journey, behind the scenes",
    forAll: true,
  },
  {
    platform: "Instagram (Tech)",
    handle: "@techiemuaishaq",
    url: "https://instagram.com/techiemuaishaq",
    icon: Instagram,
    color: "#00CFFF",
    description: "Coding tips, tech content, and Tech Academy updates",
    forAcademy: "tech",
  },
  {
    platform: "Instagram (Forex)",
    handle: "@muaishaqforexacademy",
    url: "https://instagram.com/muaishaqforexacademy",
    icon: Instagram,
    color: "#C9A84C",
    description: "Trading analysis, SMC/CRT insights, Forex Academy updates",
    forAcademy: "forex",
  },
  {
    platform: "Twitter / X",
    handle: "@Muaishaq",
    url: "https://x.com/Muaishaq",
    icon: Twitter,
    color: "#1DA1F2",
    description: "Thoughts on markets, tech, and life",
    forAll: true,
  },
  {
    platform: "TikTok",
    handle: "@Muaishaq",
    url: "https://tiktok.com/@Muaishaq",
    icon: Music2,
    color: "#69C9D0",
    description: "Short-form trading and coding content",
    forAll: true,
  },
];

function DashboardCommunity() {
  const { user } = useAuth();
  const accent = user?.academy === "tech" ? "#00CFFF" : "#C9A84C";

  const visibleLinks = socialLinks.filter(link => {
    if (link.forAll) return true;
    if (link.forAcademy === user?.academy) return true;
    return false;
  });

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-white text-2xl font-bold">Community</h1>
        <p className="text-white/50 text-sm mt-1">
          Connect with your instructor and fellow students across platforms
        </p>
      </div>

      {/* Social Links */}
      <div>
        <h2 className="text-white/70 text-sm font-semibold uppercase tracking-wider mb-4">
          Follow for Daily Tips & Updates
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleLinks.map((link) => {
            const Icon = link.icon;
            return (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-xl hover:border-white/20 hover:bg-white/8 transition-all"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${link.color}20` }}
                >
                  <Icon size={22} style={{ color: link.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm">{link.platform}</p>
                  <p className="text-white/40 text-xs">{link.handle}</p>
                  <p className="text-white/30 text-xs mt-0.5 truncate">{link.description}</p>
                </div>
                <ExternalLink size={14} className="text-white/20 group-hover:text-white/50 shrink-0 transition-colors" />
              </a>
            );
          })}
        </div>
      </div>

      {/* Batch Chat */}
      <div>
        <h2 className="text-white/70 text-sm font-semibold uppercase tracking-wider mb-4">
          Batch Group Chat
        </h2>
        <div className="p-6 bg-white/5 border border-white/10 rounded-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${accent}20` }}>
              <MessageCircle size={22} style={{ color: accent }} />
            </div>
            <div className="flex-1">
              <p className="text-white font-semibold text-sm">Your Batch Group</p>
              <p className="text-white/40 text-xs mt-0.5">
                Your batch group chat will appear here once you are enrolled in a mentorship batch
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold border" style={{ borderColor: `${accent}40`, color: accent }}>
              Coming Soon
            </span>
          </div>
        </div>
      </div>

      {/* Academy Lounge */}
      <div>
        <h2 className="text-white/70 text-sm font-semibold uppercase tracking-wider mb-4">
          Academy Lounge
        </h2>
        <div className="p-6 bg-white/5 border border-white/10 rounded-xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${accent}20` }}>
              <MessageCircle size={22} style={{ color: accent }} />
            </div>
            <div className="flex-1">
              <p className="text-white font-semibold text-sm">
                {user?.academy === "tech" ? "Tech Academy Lounge" : "Forex Academy Lounge"}
              </p>
              <p className="text-white/40 text-xs mt-0.5">
                A space for all {user?.academy === "tech" ? "Tech" : "Forex"} Academy students to connect, share insights, and learn together
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold border" style={{ borderColor: `${accent}40`, color: accent }}>
              Coming Soon
            </span>
          </div>
        </div>
      </div>

      {/* Encouragement note */}
      <div className="p-4 rounded-xl border text-sm" style={{ borderColor: `${accent}30`, backgroundColor: `${accent}08` }}>
        <p style={{ color: accent }} className="font-semibold mb-1">💡 Stay Connected</p>
        <p className="text-white/50 text-xs leading-relaxed">
          Following the academy on social media is the best way to get daily trading tips, coding insights, 
          batch opening announcements, and free content between classes. Don't miss out!
        </p>
      </div>
    </div>
  );
}
