import { useEffect,useState } from 'react'
import PartyList from "./PartyList.jsx";
import AddCharacterForm from "./AddCharacterForm.jsx";
import './App.css'

// Small helper for talking to the server. Sends JSON, reads JSON back,
// and throws an Error with the server's message if the request failed.
async function request(url, method = "GET", body) {
    const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Something went wrong.");
    return data;
}

export default function App() {
    // every character from database, plus loading/error state
    const [characters, setCharacters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // run once when page opens, get party from server
    useEffect(() => {
        request("/api/characters")
            .then((data) => setCharacters(data))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    // server sends back updated character after each change
    // replaces old character with new one instead of refetching the whole party
    function replaceCharacter(updated) {
        setCharacters((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
    }

    // wrap async server calls in a try/catch to show errors to the user
    async function run(action) {
        setError("");
        try {
            await action();
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        }
    }

    // passed down as function props
    // each talks to server and updates state

    // add new character, sort again by name
    // keep alphabetical
    function handleAdd(newCharacter) {
        return run(async () => {
            const created = await request("/api/characters", "POST", newCharacter);
            setCharacters((prev) =>
                [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
            );
        });
    }

    // damage or heal character by id+amount
    // negative or positive, server makes sure hp stays between 0 and maxHp

    // negative amount
    function handleDamage(id, amount) {
        return run(async () => {
            replaceCharacter(await request(`/api/characters/${id}/hp`, "PATCH", { amount: -amount }));
        });
    }

    // positive amount
    function handleHeal(id, amount) {
        return run(async () => {
            replaceCharacter(await request(`/api/characters/${id}/hp`, "PATCH", { amount }));
        });
    }

    // add item to character inventory
    // use name
    function handleAddItem(id, item) {
        return run(async () => {
            replaceCharacter(await request(`/api/characters/${id}/items`, "POST", item));
        });
    }

    // remove item from character inventory
    // use name
    function handleRemoveItem(id, itemName) {
        return run(async () => {
            // encodeURIComponent so names with spaces like "healing potion" work
            replaceCharacter(
                await request(`/api/characters/${id}/items/${encodeURIComponent(itemName)}`, "DELETE")
            );
        });
    }

    // remove character from party
    // server deletes from database, removed from state
    function handleRemove(id) {
        return run(async () => {
            await request(`/api/characters/${id}`, "DELETE");
            setCharacters((prev) => prev.filter((c) => c._id !== id));
        });
    }
    // show error message, dismiss
    // show loading message while waiting for server
    return (
        <div className="app">
            <h1>Tabletop Party Manager</h1>

            {error && (
                <p className="error" onClick={() => setError("")}>
                    {error} (click to dismiss)
                </p>
            )}

            <AddCharacterForm onAdd={handleAdd} />

            
            {loading ? (
                <p>Loading party...</p>
            ) : (
                <PartyList
                    characters={characters}
                    onDamage={handleDamage}
                    onHeal={handleHeal}
                    onAddItem={handleAddItem}
                    onRemoveItem={handleRemoveItem}
                    onRemove={handleRemove}
                />
            )}
        </div>
    );
}