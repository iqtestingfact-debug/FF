import React from 'react';
import { HelpCircle, Info, Mail, ShieldCheck, FileText } from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { TopHud } from './TopHud';

interface LegalScreenProps {
  mode: 'privacy' | 'terms' | 'about' | 'help';
  onBack: () => void;
  onOpenCoins: () => void;
  onOpenDiamonds: () => void;
  onOpenProfile: () => void;
  onNavigate?: (screen: 'privacy' | 'terms' | 'about' | 'help') => void;
}

export const LegalScreen: React.FC<LegalScreenProps> = ({
  mode,
  onBack,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
  onNavigate,
}) => {
  const title =
    mode === 'privacy'
      ? 'Privacy Policy'
      : mode === 'terms'
        ? 'Terms & Conditions'
        : mode === 'help'
          ? 'Help & Support'
          : 'About Zyntra Puzzles';

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#13193b] via-[#0c1028] to-[#060814]">
      <TopHud
        title={title}
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 flex flex-col gap-3 text-xs leading-relaxed text-slate-200/90">
        {mode === 'about' && (
          <>
            <div className="rounded-2xl zyntra-surface p-4 flex items-center gap-3 border-amber-400/35">
              <img
                src={GAME_ASSETS.appIcon}
                alt="Zyntra Puzzles icon"
                className="w-16 h-16 rounded-2xl border border-amber-300/40 object-cover shrink-0"
              />
              <div>
                <h2 className="font-display text-lg font-extrabold text-white">ZYNTRA PUZZLES</h2>
                <p className="text-[11px] text-amber-300 font-bold">PLAY • SOLVE • UNLOCK • EXPLORE</p>
                <p className="text-[10px] text-slate-300 mt-0.5">Version 1.0.2 · Dev Zyntra Puzzles</p>
              </div>
            </div>

            <div className="rounded-2xl zyntra-surface p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-cyan-300 font-bold">
                <Info className="w-4 h-4" />
                <span>About the Game</span>
              </div>
              <p>
                Zyntra Puzzles is a 20-game fantasy puzzle collection featuring progressive levels,
                star collection, daily spin wheel, missions, virtual coin shop, and visual themes
                — playable immediately with no account login required.
              </p>
            </div>

            <div className="rounded-2xl zyntra-surface p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-amber-300 font-bold">
                <Mail className="w-4 h-4" />
                <span>Official Developer Contact</span>
              </div>
              <p>Developer: <strong className="text-white">Dev Zyntra Puzzles</strong></p>
              <p>Email: <strong className="text-cyan-200">teamjsrofficial517@gmail.com</strong></p>
              <p className="text-[10px] text-slate-400 mt-1">© 2026 Dev Zyntra Puzzles. All rights reserved.</p>
            </div>

            {onNavigate && (
              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => onNavigate('privacy')} className="h-10 rounded-xl bg-white/10 text-[11px] font-bold text-cyan-200">Privacy</button>
                <button type="button" onClick={() => onNavigate('terms')} className="h-10 rounded-xl bg-white/10 text-[11px] font-bold text-cyan-200">Terms</button>
                <button type="button" onClick={() => onNavigate('help')} className="h-10 rounded-xl bg-white/10 text-[11px] font-bold text-cyan-200">Support</button>
              </div>
            )}
          </>
        )}

        {mode === 'privacy' && (
          <div className="rounded-2xl zyntra-surface p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>Privacy Policy — ZYNTRA PUZZLES</span>
            </div>
            <p className="text-[10px] text-slate-400">Effective Date: 2026 · Developer: Dev Zyntra Puzzles</p>
            <section>
              <h3 className="font-bold text-white mb-1">1. Instant Guest Access &amp; Local Storage</h3>
              <p>Zyntra Puzzles does not require Google Sign-In, email registration, or passwords to play. Game progress, virtual coins, gems, themes, stars, and settings are stored locally on your device.</p>
            </section>
            <section>
              <h3 className="font-bold text-white mb-1">2. Advertising &amp; Start.io SDK</h3>
              <p>The native Android app integrates the <strong>Start.io (formerly StartApp) SDK</strong> to display Banner, Interstitial, and optional Rewarded Video advertisements. Start.io may collect device information, Android Advertising ID (AAID), IP-derived approximate location, and ad interaction metrics in accordance with Start.io’s privacy policy (https://www.start.io/policy/privacy-policy/) to serve and measure ads and prevent fraud.</p>
            </section>
            <section>
              <h3 className="font-bold text-white mb-1">3. Rewarded Video Verification</h3>
              <p>Virtual rewards (such as +30 Coins, extra moves, hints, or extra spins) are granted only after a rewarded ad callback completes. If no ad is available or an ad is closed early, no reward is credited.</p>
            </section>
            <section>
              <h3 className="font-bold text-white mb-1">4. Internet Connection &amp; Guest Play</h3>
              <p>Zyntra Puzzles requires an active internet connection for advertising and live checks — it is not an offline-only game. No Google Sign-In, account login, or online leaderboard is required; your progress is stored locally on your device.</p>
            </section>
            <section>
              <h3 className="font-bold text-white mb-1">5. Children’s Privacy &amp; Your Rights</h3>
              <p>You can export, restore, or reset your local save data anytime inside Settings. For privacy requests, data deletion, or questions regarding children’s privacy, email us directly at <strong className="text-cyan-200">teamjsrofficial517@gmail.com</strong>.</p>
            </section>
          </div>
        )}

        {mode === 'terms' && (
          <div className="rounded-2xl zyntra-surface p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
              <FileText className="w-4 h-4" />
              <span>Terms &amp; Conditions</span>
            </div>
            <section>
              <h3 className="font-bold text-white mb-1">1. Virtual Currency &amp; Items</h3>
              <p>Coins, Diamonds/Gems, boosters, skins, frames, and themes inside Zyntra Puzzles are virtual in-game items with no real-world monetary value and cannot be exchanged for cash.</p>
            </section>
            <section>
              <h3 className="font-bold text-white mb-1">2. Fair Play</h3>
              <p>Players agree not to exploit bugs, manipulate local reward counters, or interfere with advertising SDK callbacks.</p>
            </section>
            <section>
              <h3 className="font-bold text-white mb-1">3. Advertisements</h3>
              <p>Online advertising keeps Zyntra Puzzles free to play. Rewarded ads are strictly optional and clearly labeled.</p>
            </section>
            <section>
              <h3 className="font-bold text-white mb-1">4. Contact</h3>
              <p>Questions? Reach Dev Zyntra Puzzles at <strong className="text-cyan-200">teamjsrofficial517@gmail.com</strong>.</p>
            </section>
          </div>
        )}

        {mode === 'help' && (
          <div className="rounded-2xl zyntra-surface p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <HelpCircle className="w-4 h-4" />
              <span>Help &amp; Support</span>
            </div>
            <p><strong className="text-white">Q: Do I need to sign in?</strong><br />No! Open the game and play immediately. Your nickname and avatar can be customized anytime under Profile.</p>
            <p><strong className="text-white">Q: How do I earn Coins fast?</strong><br />Complete levels, spin the Daily Wheel, finish Daily Missions, claim Daily Rewards, or watch optional Rewarded Ads (+30 Coins when available).</p>
            <p><strong className="text-white">Q: Where is my progress saved?</strong><br />Progress saves automatically after every move and level completion on your device.</p>
            <p><strong className="text-white">Q: Need help or found a bug?</strong><br />Email us at <strong className="text-cyan-200">teamjsrofficial517@gmail.com</strong> with your device model and game screen name.</p>
          </div>
        )}
      </main>
    </div>
  );
};
