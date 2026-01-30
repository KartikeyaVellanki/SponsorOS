import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const LandingPage = () => (
  <div className="min-h-screen px-6 py-12">
    <header className="mx-auto flex max-w-6xl items-center justify-between">
      <div className="font-display text-xl text-text">SponsorOS</div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" asChild>
          <Link to="/marketplace">Enter app</Link>
        </Button>
        <Button asChild>
          <Link to="/onboarding">Start demo</Link>
        </Button>
      </div>
    </header>
    <main className="mx-auto mt-16 grid max-w-6xl gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="space-y-6"
      >
        <Badge variant="accent">Sponsorship OS • ROI Engine</Badge>
        <h1 className="font-display text-4xl text-text lg:text-5xl">
          The premium marketplace for sponsorships — built for data-forward brands.
        </h1>
        <p className="text-lg text-subtext">
          SponsorOS combines curated inventory, explainable matching, and a measurable ROI engine. Launch
          campaigns, message creators, and ship offers in minutes.
        </p>
        <div className="flex flex-wrap gap-4">
          <Button size="lg" asChild>
            <Link to="/onboarding">Launch campaign</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/marketplace">Explore marketplace</Link>
          </Button>
        </div>
        <div className="grid gap-4 text-sm text-subtext sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card/60 p-4">
            <p className="text-xs uppercase text-subtext">Match Engine</p>
            <p className="mt-2 text-base text-text">Explainable, multi-factor similarity.</p>
          </div>
          <div className="rounded-2xl border border-border bg-card/60 p-4">
            <p className="text-xs uppercase text-subtext">Pipeline</p>
            <p className="mt-2 text-base text-text">Deal stages, notes, and ROI signals.</p>
          </div>
          <div className="rounded-2xl border border-border bg-card/60 p-4">
            <p className="text-xs uppercase text-subtext">Automation</p>
            <p className="mt-2 text-base text-text">Send offers + payments + emails.</p>
          </div>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="rounded-3xl border border-white/10 bg-panel/50 p-8 shadow-float backdrop-blur"
      >
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card/70 p-5">
            <p className="text-xs text-subtext">Active ROI prediction</p>
            <p className="mt-2 text-3xl font-semibold text-text">2.1x – 2.6x</p>
            <p className="mt-2 text-sm text-subtext">Confidence band + explainability factors.</p>
          </div>
          <div className="rounded-2xl border border-border bg-card/70 p-5">
            <p className="text-xs text-subtext">Deal velocity</p>
            <p className="mt-2 text-3xl font-semibold text-text">12 days</p>
            <p className="mt-2 text-sm text-subtext">Average time from intro to offer sent.</p>
          </div>
          <div className="rounded-2xl border border-border bg-card/70 p-5">
            <p className="text-xs text-subtext">Match quality</p>
            <p className="mt-2 text-3xl font-semibold text-text">92%</p>
            <p className="mt-2 text-sm text-subtext">Geo + category + audience alignment.</p>
          </div>
        </div>
      </motion.div>
    </main>
  </div>
);

export default LandingPage;
