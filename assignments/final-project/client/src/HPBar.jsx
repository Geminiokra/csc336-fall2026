// health bar that shrinks + changes color as hp goes down
export default function HPBar({ hp, maxHp }) {
    // calculate percentage of health remaining, avoid divide by zero
    const percent = maxHp > 0 ? (hp / maxHp) * 100 : 0;

    // green when healthy, yellow when low, red when critical
    let color = "#3cb043";
    if (percent <= 50) color = "#f2c94c";
    if (percent <= 25) color = "#e5484d";

    return (
        <div className="hp-bar-wrapper">
            <div className="hp-bar">
                {/* width = percent of max hp, so bar shrinks
                css transition smooths animation */}
                <div className="hp-bar-fill" style={{ width: `${percent}%`, backgroundColor: color }} />
            </div>
            {/* shows down at 0 hp, otherwise current/max */}
            <span className="hp-text">
                {hp === 0 ? "DOWN" : `${hp} / ${maxHp} HP`}
            </span>
        </div>
    );
}