import { useState } from "react";
import HPBar from "./HPBar.jsx";
import Inventory from "./Inventory.jsx";

// one character; shows name, class, hp bar, inventory, & buttons to damage/heal/remove/add/remove items
export default function CharacterCard({ character, onDamage, onHeal, onAddItem, onRemoveItem, onRemove }) {
    // how much to damage/heal by; default 1, min 1
    // each card keeps own amount
    const [amount, setAmount] = useState(1);

    // pull fields out of character object for easier access
    const { _id, name, className, hp, maxHp, inventory } = character;
    const value = Math.max(1, Number(amount) || 1);

    return (
        // if hp = 0, add "downed" class to card
        <div className={`character-card ${hp === 0 ? "downed" : ""}`}>
            <div className="card-header">
                <h2>{name}</h2>
                <span className="class-name">{className}</span>
                <button
                    className="remove-btn"
                    // confirm before removing character from party
                    onClick={() => {
                        if (confirm(`Remove ${name} from the party?`)) onRemove(_id);
                    }}
                >
                    ✕
                </button>
            </div>

            <HPBar hp={hp} maxHp={maxHp} />

            <div className="hp-controls">
                <input
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                />
                {/* call function props from App, updates mongo
                damage disabled when hp is 0, heal disabled when hp is max */}
                <button className="damage-btn" onClick={() => onDamage(_id, value)} disabled={hp === 0}>
                    Damage
                </button>
                <button className="heal-btn" onClick={() => onHeal(_id, value)} disabled={hp === maxHp}>
                    Heal
                </button>
            </div>

            {/* inventory only knows items, wrap handlers with characters id */}
            <Inventory
                items={inventory}
                onAddItem={(item) => onAddItem(_id, item)}
                onRemoveItem={(itemName) => onRemoveItem(_id, itemName)}
            />
        </div>
    );
}