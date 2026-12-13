import { useState } from "react";

// form to add new character; calls onAdd prop when submitted
// resets fields if onAdd returns true (success)
export default function AddCharacterForm({ onAdd }) {   
    // state for form inputs
    const [name, setName] = useState("");
    const [className, setClassName] = useState("");
    const [maxHp, setMaxHp] = useState(10);

    async function handleSubmit(e) {
        e.preventDefault();
        const ok = await onAdd({ name, className, maxHp: Number(maxHp) });
        // is name is duplicate, call error but don't reset fields
        if (ok) {
            setName("");
            setClassName("");
            setMaxHp(10);
        }
    }

    return (
        <form className="add-character-form" onSubmit={handleSubmit}>
            <h2>Add a Character</h2>
            <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input placeholder="Class" value={className} onChange={(e) => setClassName(e.target.value)} required />
            <label>
                Max HP
                <input type="number" min="1" value={maxHp} onChange={(e) => setMaxHp(e.target.value)} required />
            </label>
            <button type="submit">Add to Party</button>
        </form>
    );
}