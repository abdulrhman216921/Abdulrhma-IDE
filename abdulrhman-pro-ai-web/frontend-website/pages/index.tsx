/**
 * Abdulrhman.pro AI - Landing Page
 * © 2024 Abdulrhman.pro
 */

import React from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { FaRobot, FaCloud, FaUsers, FaCode, FaRocket, FaCheckCircle } from 'react-icons/fa';

export default function Home() {
  return (
    <>
      <Head>
        <title>Abdulrhman.pro AI - Cloud-Native AI Development Platform</title>
        <meta name="description" content="منصة ويب مفتوحة المصدر للتطوير المدعوم بالذكاء الاصطناعي" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main style={styles.main}>
        {/* Hero Section */}
        <section style={styles.hero}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            style={styles.heroContent}
          >
            <h1 style={styles.heroTitle}>
              <span style={styles.gradient}>Abdulrhman.pro AI</span>
            </h1>
            <h2 style={styles.heroSubtitle}>
              منصة التطوير السحابية المدعومة بالذكاء الاصطناعي
            </h2>
            <p style={styles.heroDescription}>
              Cloud-Native AI Development Platform<br />
              Built with Eclipse Theia & MetaGPT
            </p>
            <div style={styles.heroButtons}>
              <a href="https://app.abdulrhman.pro" style={styles.buttonPrimary}>
                <FaRocket style={styles.buttonIcon} />
                ابدأ مجاناً / Start Free
              </a>
              <a href="#features" style={styles.buttonSecondary}>
                Learn More
              </a>
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section id="features" style={styles.features}>
          <h2 style={styles.sectionTitle}>المميزات / Features</h2>
          <div style={styles.featureGrid}>
            <FeatureCard
              icon={<FaRobot />}
              title="6 AI Agents"
              description="MetaGPT, Code Engineer, Debugger, Project Manager, Analyzer, UI Designer"
            />
            <FeatureCard
              icon={<FaCloud />}
              title="Cloud Integration"
              description="Full integration with Google Cloud & Amazon AWS services"
            />
            <FeatureCard
              icon={<FaUsers />}
              title="Real-time Collaboration"
              description="Work together with your team in real-time"
            />
            <FeatureCard
              icon={<FaCode />}
              title="Web-Based IDE"
              description="Full-featured development environment in your browser"
            />
          </div>
        </section>

        {/* Pricing Section */}
        <section style={styles.pricing}>
          <h2 style={styles.sectionTitle}>الخطط / Pricing</h2>
          <div style={styles.pricingGrid}>
            <PricingCard
              title="Free"
              price="$0"
              features={[
                '3 Projects',
                '100 AI Requests/month',
                '500 MB Storage',
                'Basic Features'
              ]}
            />
            <PricingCard
              title="Pro"
              price="$29"
              featured={true}
              features={[
                'Unlimited Projects',
                '1000 AI Requests/month',
                '10 GB Storage',
                'Priority Support',
                'Advanced Features'
              ]}
            />
            <PricingCard
              title="Team"
              price="$99"
              features={[
                'Everything in Pro',
                'Team Collaboration',
                '100 GB Storage',
                'Member Management'
              ]}
            />
          </div>
        </section>

        {/* CTA Section */}
        <section style={styles.cta}>
          <h2 style={styles.ctaTitle}>Ready to Start? / جاهز للبدء؟</h2>
          <p style={styles.ctaDescription}>
            Join thousands of developers using AI-powered development
          </p>
          <a href="https://app.abdulrhman.pro" style={styles.buttonPrimary}>
            Get Started Now
          </a>
        </section>

        {/* Footer */}
        <footer style={styles.footer}>
          <p>© 2024 Abdulrhman.pro - All Rights Reserved</p>
          <p>
            <a href="https://abdulrhman.pro" style={styles.footerLink}>Website</a>
            {' | '}
            <a href="https://github.com/abdulrhman-pro" style={styles.footerLink}>GitHub</a>
            {' | '}
            <a href="#" style={styles.footerLink}>Docs</a>
          </p>
          <p style={styles.footerLicense}>
            Open Source - MIT License
          </p>
        </footer>
      </main>
    </>
  );
}

function FeatureCard({ icon, title, description }: any) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      style={styles.featureCard}
    >
      <div style={styles.featureIcon}>{icon}</div>
      <h3 style={styles.featureTitle}>{title}</h3>
      <p style={styles.featureDescription}>{description}</p>
    </motion.div>
  );
}

function PricingCard({ title, price, features, featured = false }: any) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      style={featured ? styles.pricingCardFeatured : styles.pricingCard}
    >
      {featured && <div style={styles.featuredBadge}>Most Popular</div>}
      <h3 style={styles.pricingTitle}>{title}</h3>
      <div style={styles.price}>{price}<span style={styles.priceUnit}>/month</span></div>
      <ul style={styles.featureList}>
        {features.map((feature: string, index: number) => (
          <li key={index} style={styles.featureItem}>
            <FaCheckCircle style={styles.checkIcon} /> {feature}
          </li>
        ))}
      </ul>
      <button style={featured ? styles.buttonPrimary : styles.buttonSecondary}>
        Choose Plan
      </button>
    </motion.div>
  );
}

const styles: any = {
  main: {
    minHeight: '100vh',
    backgroundColor: '#0a0a0a',
    color: '#ffffff'
  },
  hero: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%)'
  },
  heroContent: {
    textAlign: 'center',
    maxWidth: '900px'
  },
  heroTitle: {
    fontSize: '4rem',
    fontWeight: 'bold',
    marginBottom: '1rem'
  },
  gradient: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  heroSubtitle: {
    fontSize: '2rem',
    marginBottom: '1rem',
    color: '#a0a0a0'
  },
  heroDescription: {
    fontSize: '1.25rem',
    marginBottom: '2rem',
    color: '#808080',
    lineHeight: '1.8'
  },
  heroButtons: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    flexWrap: 'wrap'
  },
  buttonPrimary: {
    padding: '1rem 2rem',
    fontSize: '1.125rem',
    fontWeight: 'bold',
    color: '#ffffff',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    border: 'none',
    borderRadius: '50px',
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'transform 0.2s'
  },
  buttonSecondary: {
    padding: '1rem 2rem',
    fontSize: '1.125rem',
    fontWeight: 'bold',
    color: '#667eea',
    background: 'transparent',
    border: '2px solid #667eea',
    borderRadius: '50px',
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-block',
    transition: 'all 0.2s'
  },
  buttonIcon: {
    fontSize: '1.25rem'
  },
  features: {
    padding: '6rem 2rem',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  sectionTitle: {
    fontSize: '3rem',
    textAlign: 'center',
    marginBottom: '4rem',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem'
  },
  featureCard: {
    padding: '2rem',
    backgroundColor: '#1a1a2e',
    borderRadius: '12px',
    textAlign: 'center',
    border: '1px solid #2a2a3e'
  },
  featureIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
    color: '#667eea'
  },
  featureTitle: {
    fontSize: '1.5rem',
    marginBottom: '1rem'
  },
  featureDescription: {
    color: '#a0a0a0',
    lineHeight: '1.6'
  },
  pricing: {
    padding: '6rem 2rem',
    backgroundColor: '#0f0f1a',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  pricingGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '2rem'
  },
  pricingCard: {
    padding: '2rem',
    backgroundColor: '#1a1a2e',
    borderRadius: '12px',
    border: '1px solid #2a2a3e',
    position: 'relative'
  },
  pricingCardFeatured: {
    padding: '2rem',
    backgroundColor: '#1a1a2e',
    borderRadius: '12px',
    border: '2px solid #667eea',
    position: 'relative',
    transform: 'scale(1.05)'
  },
  featuredBadge: {
    position: 'absolute',
    top: '-12px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#667eea',
    color: '#ffffff',
    padding: '0.25rem 1rem',
    borderRadius: '20px',
    fontSize: '0.875rem',
    fontWeight: 'bold'
  },
  pricingTitle: {
    fontSize: '2rem',
    marginBottom: '1rem',
    textAlign: 'center'
  },
  price: {
    fontSize: '3rem',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: '2rem',
    color: '#667eea'
  },
  priceUnit: {
    fontSize: '1rem',
    color: '#a0a0a0'
  },
  featureList: {
    listStyle: 'none',
    padding: 0,
    marginBottom: '2rem'
  },
  featureItem: {
    padding: '0.75rem 0',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  checkIcon: {
    color: '#667eea'
  },
  cta: {
    padding: '6rem 2rem',
    textAlign: 'center',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #0a0a0a 100%)'
  },
  ctaTitle: {
    fontSize: '3rem',
    marginBottom: '1rem'
  },
  ctaDescription: {
    fontSize: '1.25rem',
    color: '#a0a0a0',
    marginBottom: '2rem'
  },
  footer: {
    padding: '3rem 2rem',
    textAlign: 'center',
    backgroundColor: '#0a0a0a',
    borderTop: '1px solid #2a2a3e',
    color: '#808080'
  },
  footerLink: {
    color: '#667eea',
    textDecoration: 'none',
    marginLeft: '0.5rem',
    marginRight: '0.5rem'
  },
  footerLicense: {
    marginTop: '1rem',
    fontSize: '0.875rem'
  }
};
