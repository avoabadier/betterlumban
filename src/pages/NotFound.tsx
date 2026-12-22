import Layout from '../components/Layout'
import { t, to } from '../lib/i18n'

export default function NotFound({ title = t('This page was not found'), back = '/', backLabel = t('Go to the home page') }: { title?: string; back?: string; backLabel?: string }) {
  return (
    <Layout pageBg="#F6F8FB" title={title}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '72px 24px 96px' }}>
        <div style={{ background: '#FFFFFF', border: '2px dashed #C9D6EA', borderRadius: '16px', padding: '40px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700 }}>{title}</h1>
          <p style={{ margin: 0, fontSize: '15px', color: '#4A5A70' }}>{t('The link may be old or mistyped.')}</p>
          <a href={to(back)} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: '44px', padding: '0 18px', borderRadius: '10px', background: '#0B4FB3', color: '#FFFFFF', fontSize: '15px', fontWeight: 700, textDecoration: 'none' }}>{backLabel}</a>
        </div>
      </div>
    </Layout>
  )
}
