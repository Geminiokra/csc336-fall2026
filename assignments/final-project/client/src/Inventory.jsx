import { useState } from "react";

// characters items, form to add one + remove button for each
export default function Inventory({ items, onAddItem, onRemoveItem }) {
    // state for form inputs
    const [itemName, setItemName] = useState("");
    const [qty, setQty] = useState(1);

    // run when form submitted
    async function handleSubmit(e) {
        e.preventDefault(); // stop the form from reloading the page
        if (!itemName.trim()) return; // don't add empty items
        const ok = await onAddItem({ name: itemName.trim(), qty: Number(qty) || 1 });
        if (ok) {
            setItemName("");
            setQty(1);
        }
    }

    return (
        <div className="inventory">
            <h3>Inventory</h3>
            {/* shows a message when the inventory is empty 
            otherwise show the list of items */}
            {items.length === 0 ? (
                <p className="empty">Empty</p>
            ) : (
                <ul>
                    {items.map((item) => (
                        <li key={item.name}>
                            <span>
                                {/* show item name, and if qty > 1, show ×qty */}
                                {item.name} {item.qty > 1 && <strong>×{item.qty}</strong>}
                            </span>
                            <button onClick={() => onRemoveItem(item.name)}>Remove</button>
                        </li>
                    ))}
                </ul>
            )}
            {/* form to add new item */}
            <form onSubmit={handleSubmit} className="item-form">
                <input
                    placeholder="New item"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                />
                <input
                    type="number"
                    min="1"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                />
                <button type="submit">Add</button>
            </form>
        </div>
    );
}