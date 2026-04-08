import { motion } from 'framer-motion';
import {
  BarChart3,
  Clock,
  Medal,
  ShieldCheck,
  Zap,
  Users,
  Smartphone,
  Trophy,
  ArrowRight,
  PlayCircle,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';
import FeatureCard from '../components/ui/FeatureCard.jsx';
import Footer from '../components/layout/Footer.jsx';

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthed } = useAuth();

  const features = [
    {
      icon: Zap,
      title: 'Real-time Quiz Hosting',
      description: 'Host live quizzes with instant synchronization across all participants for a seamless experience.',
    },
    {
      icon: BarChart3,
      title: 'Instant Results & Analytics',
      description: 'Get comprehensive analytics and insights immediately after quiz completion.',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Authentication',
      description: 'Enterprise-grade security with robust user authentication and data protection.',
    },
    {
      icon: Target,
      title: 'Custom Quiz Creation',
      description: 'Create customized quizzes with various question types, timers, and scoring rules.',
    },
    {
      icon: Trophy,
      title: 'Live Leaderboards',
      description: 'Engage participants with real-time rankings and competitive leaderboards.',
    },
    {
      icon: Smartphone,
      title: 'Multi-device Support',
      description: 'Access quizzes seamlessly from desktop, tablet, or mobile devices.',
    },
  ];

  const stats = [
    { value: '10K+', label: 'Quizzes Hosted' },
    { value: '50K+', label: 'Active Users' },
    { value: '99.9%', label: 'Uptime' },
    { value: '4.9/5', label: 'User Rating' },
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero Section - Centered Content, No Image */}
      <section className="relative bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(77,166,255,0.3),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(77,166,255,0.2),transparent_50%)]" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 min-h-[80vh] flex items-center justify-center sm:px-6">
          <div className="text-center py-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="mb-4 inline-block rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-primary-light backdrop-blur-sm">
                Premium Quiz Platform
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-heading text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl"
            >
              Create, Host & Analyze{' '}
              <span className="text-primary-light">Quizzes Effortlessly</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-300"
            >
              A powerful platform for educators, trainers, and businesses to manage quizzes seamlessly with real-time analytics and secure hosting.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row"
            >
              <button
                onClick={() => navigate(isAuthed ? '/app' : '/auth')}
                className="group flex items-center gap-2 rounded-xl bg-primary-light px-8 py-4 text-base font-semibold text-white shadow-lg shadow-primary-light/25 transition-all duration-200 hover:bg-blue-500 hover:shadow-xl hover:-translate-y-0.5"
              >
                {isAuthed ? 'Go to Dashboard' : 'Get Started'}
                <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
              <button
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex items-center gap-2 rounded-xl border-2 border-white/30 bg-white/5 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/10 hover:border-white/50"
              >
                <PlayCircle className="h-5 w-5" />
                Explore Features
              </button>
            </motion.div>

            {/* Hero Stats - Centered */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-4"
            >
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="font-heading text-2xl font-bold text-white sm:text-3xl">{stat.value}</div>
                  <div className="mt-1 text-sm text-gray-400">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Bottom Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0 120L60 110C120 100 240 80 360 75C480 70 600 80 720 85C840 90 960 90 1080 85C1200 80 1320 70 1380 65L1440 60V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              fill="white"
            />
          </svg>
        </div>
      </section>

      {/* Features Section - Horizontally Scrollable */}
      <section id="features" className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="mb-16 text-center">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-4 inline-block text-sm font-semibold uppercase tracking-wider text-primary-light"
            >
              Features
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="font-heading text-3xl font-bold text-navy-900 sm:text-4xl"
            >
              Everything You Need to Host{' '}
              <span className="text-gradient">Perfect Quizzes</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mx-auto mt-4 max-w-2xl text-gray-600"
            >
              Scroll through our comprehensive suite of tools to explore features that empower you to create engaging quizzes.
            </motion.p>
          </div>

          {/* Features Scrollable Cards */}
          <div className="relative -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            <div 
              className="flex gap-6 overflow-x-auto pb-6 pt-2 snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }}
            >
              {features.map((feature, idx) => (
                <div key={feature.title} className="flex-shrink-0 w-[300px] snap-start">
                  <FeatureCard
                    icon={feature.icon}
                    title={feature.title}
                    description={feature.description}
                    delay={idx * 0.05}
                  />
                </div>
              ))}
            </div>
            {/* Scroll Hint */}
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-500">
              <span>Scroll to explore</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="bg-gradient-to-br from-blue-50 to-indigo-50 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            {/* Text Content */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="mb-4 inline-block text-sm font-semibold uppercase tracking-wider text-primary-light">
                About Us
              </span>
              <h2 className="font-heading text-3xl font-bold text-navy-900 sm:text-4xl">
                About SARXLabs
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-gray-600">
                SARXLabs is a technology-driven organization focused on building smart, scalable solutions for education and enterprise training.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-gray-600">
                We believe in transforming the way knowledge is assessed and shared. Our platform combines cutting-edge technology with intuitive design to deliver exceptional quiz experiences for organizations worldwide.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-light/20">
                    <ShieldCheck className="h-4 w-4 text-primary-light" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Enterprise Security</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-light/20">
                    <Clock className="h-4 w-4 text-primary-light" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">24/7 Support</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-light/20">
                    <Users className="h-4 w-4 text-primary-light" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Trusted by 500+ Orgs</span>
                </div>
              </div>
            </motion.div>

            {/* Visual/Image */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="relative rounded-3xl bg-white p-2 shadow-xl">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 to-navy-700">
                  <div className="flex h-full items-center justify-center">
                    <div className="text-center">
                      <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10">
                        <Medal className="h-10 w-10 text-white" />
                      </div>
                      <h3 className="font-heading text-2xl font-bold text-white">Excellence in Education</h3>
                      <p className="mt-2 text-gray-300">Building the future of assessment</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative Elements */}
              <div className="absolute -bottom-6 -left-6 -z-10 h-32 w-32 rounded-full bg-primary-light/20 blur-2xl" />
              <div className="absolute -right-6 -top-6 -z-10 h-32 w-32 rounded-full bg-navy-900/10 blur-2xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative bg-navy-900 py-16 sm:py-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-primary-light/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="font-heading text-3xl font-bold text-white sm:text-4xl"
          >
            Ready to Transform Your Assessment Process?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mx-auto mt-4 max-w-2xl text-lg text-gray-300"
          >
            Join thousands of educators and organizations who trust our platform for their assessment needs.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-8"
          >
            <button
              onClick={() => navigate(isAuthed ? '/app' : '/auth')}
              className="rounded-xl bg-white px-8 py-4 text-base font-semibold text-navy-900 shadow-lg transition-all duration-200 hover:bg-gray-100 hover:shadow-xl hover:-translate-y-0.5"
            >
              {isAuthed ? 'Go to Dashboard' : 'Start Free Trial'}
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
