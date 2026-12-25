import { ContactSection } from '@/components/contact-form'
import { DiscordBand } from '@/components/discord-band'
import { HomeStage } from '@/components/home-stage'
import { LatestPosts } from '@/components/latest-posts'
import { Roster } from '@/components/roster'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HomeStage />
        <Roster />
        <LatestPosts />
        <DiscordBand />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  )
}
