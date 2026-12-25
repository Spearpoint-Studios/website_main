import { dinosaurs, inRows } from '@/content/game'

export function Roster() {
  return (
    <section className="section roster-section">
      <div className="shell">
        <div className="section-head">
          <h2 className="heading">Who will you be?</h2>
          <p className="lede">
            These {dinosaurs.length} dinosaurs come with skins to choose from, and they are not the
            only ones in the game.
          </p>
        </div>
        <div className="roster">
          {inRows(dinosaurs, 2).map((row) => (
            <ul key={row[0]} className="roster-row">
              {row.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
