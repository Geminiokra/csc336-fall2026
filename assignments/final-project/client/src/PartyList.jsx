import CharacterCard from "./CharacterCard.jsx";

// show every character as a card
// hands data and functions down to each card
export default function PartyList({ characters, onDamage, onHeal, onAddItem, onRemoveItem, onRemove }) {
    // if no characters, show message
    if (characters.length === 0) {
        return <p>No characters yet. Add one above!</p>;
    }

    // one card per character
    // use key so React can track which card is which
    return (
        <div className="party-list">
            {characters.map((character) => (
                <CharacterCard
                    key={character._id}
                    character={character}
                    onDamage={onDamage}
                    onHeal={onHeal}
                    onAddItem={onAddItem}
                    onRemoveItem={onRemoveItem}
                    onRemove={onRemove}
                />
            ))}
        </div>
    );
}