import { Action } from '@/components/action'
import { StageShow } from '@/components/stage'
import { game } from '@/content/game'
import { allPosts } from '@/content/posts'
import { site } from '@/content/site'

export function HomeStage() {
  const notes = allPosts().find((post) => post.meta.tag === 'Release notes')

  return (
    <StageShow
      copy={[
        <div key="studio" className="opening">
          <h1 className="display">
            {site.tagline.map((line) => (
              <span className="line" key={line}>
                <span>{line} </span>
              </span>
            ))}
          </h1>
          <p className="stage-lede">{site.description}</p>
          <div className="actions">
            <Action href="/#game" look="spear">See our game</Action>
            <Action href={site.discordUrl}>Join the Discord</Action>
          </div>
        </div>,
        <div key="game">
          <h2 className="display">{game.title}</h2>
          <p className="stage-lede">
            Our game on Roblox. Pick a dinosaur, find the others, and see what happens. The
            rebuilt version is out now.
          </p>
          <div className="actions">
            {game.playUrl ? (
              <Action href={game.playUrl} look="spear">Play on Roblox</Action>
            ) : (
              <Action href={site.discordUrl} look="spear">Find us on Discord</Action>
            )}
          </div>
        </div>,
        <div key="town">
          <h2 className="display">Or take the human side</h2>
          <p className="stage-lede">
            Most of the human builds were remade for this version, the town included. There are
            ATVs and helicopters for when things go wrong.
          </p>
          {notes ? (
            <div className="actions">
              <Action href={`/blog/${notes.meta.slug}`}>Read the release notes</Action>
            </div>
          ) : null}
        </div>,
      ]}
    />
  )
}
