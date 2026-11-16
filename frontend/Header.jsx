import NavButton from "./NavButton";

function Header({ activeCategory, onCategoryChange }) {
  const categories = ["Vegetables", "Fruits", "Poultry"];

  return (
    <header className="store-header">
      <h1 className="store-name">Kubo</h1>

      <nav className="navigation">
        {categories.map((category) => (
          <NavButton
            key={category}
            label={category}
            active={activeCategory === category}
            onClick={() => onCategoryChange(category)}
          />
        ))}
      </nav>
    </header>
  );
}

export default Header;
