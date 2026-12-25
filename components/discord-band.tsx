import Image from 'next/image'
import { Action } from '@/components/action'
import { site } from '@/content/site'

export function DiscordBand() {
  return (
    <section className="band">
      <Image src="/brand/cover.jpg" alt="" fill sizes="100vw" className="band-image" />
      <div className="shell band-in">
        <h2 className="heading">Come and say hello</h2>
        <p>Most of our conversations happen on Discord, with the people who play and the people who build.</p>
        <Action href={site.discordUrl} look="spear">Join the Discord</Action>
      </div>
    </section>
  )
}
