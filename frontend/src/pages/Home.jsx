
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Home as HomeIcon,
  Building2,
  ShieldCheck,
  Headphones,
  ArrowRight,
  KeyRound,
} from "lucide-react";
import RecentlyViewed from "../components/property/RecentlyViewed";

function Home() {
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("");

  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();

    if (location.trim()) {
      params.set("city", location.trim());
    }

    if (propertyType) {
      params.set("propertyType", propertyType);
    }

    const query = params.toString();
    navigate(query ? `/properties?${query}` : "/properties");
  };

  const categories = [
    {
      title: "Apartments",
      description: "Comfortable apartment living",
      propertyType: "Apartment",
      icon: Building2,
    },
    {
      title: "Independent Houses",
      description: "Enjoy your own private space",
      propertyType: "Independent House",
      icon: HomeIcon,
    },
    {
      title: "Villas",
      description: "Spacious premium homes",
      propertyType: "Villa",
      icon: KeyRound,
    },
  ];

  const benefits = [
    {
      title: "Verified Listings",
      description:
        "Find property listings reviewed by our administration.",
      icon: ShieldCheck,
    },
    {
      title: "Easy Property Search",
      description:
        "Discover rental properties using location and filters.",
      icon: Search,
    },
    {
      title: "Direct Owner Contact",
      description:
        "Connect directly with property owners.",
      icon: Headphones,
    },
  ];

  return (
    <main>

      {/* HERO SECTION */}

      <section className="hero-section">
        <div className="container hero-container">

          <div className="hero-content">

            <span className="hero-tag">
              FIND YOUR PERFECT HOME
            </span>

            <h1>
              Find a Home That
              <span> Feels Like Yours.</span>
            </h1>

            <p>
              Discover rental homes that match your lifestyle
              and budget. Explore properties and connect
              directly with property owners.
            </p>

            {/* PROPERTY SEARCH */}

            <form
              className="hero-search"
              onSubmit={handleSearch}
            >
              <div className="search-input-group">
                <MapPin size={20} />

                <input
                  type="text"
                  placeholder="Enter city or location"
                  value={location}
                  onChange={(e) =>
                    setLocation(e.target.value)
                  }
                />
              </div>

              <div className="search-select-group">
                <HomeIcon size={20} />

                <select
                  value={propertyType}
                  onChange={(e) =>
                    setPropertyType(e.target.value)
                  }
                >
                  <option value="">All Property Types</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Independent House">
                    Independent House
                  </option>
                  <option value="Villa">Villa</option>
                  <option value="Studio">Studio</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary">
                <Search size={18} />
                Search
              </button>
            </form>

            <div className="hero-note">
              <span>
                <ShieldCheck size={17} />
                Admin-approved listings
              </span>
              <span>
                <Headphones size={17} />
                Direct owner contact
              </span>
              <span>
                <KeyRound size={17} />
                Zero brokerage
              </span>
            </div>

          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1000"
              alt="Modern rental house"
            />

            <div className="hero-image-label">
              <Building2 size={20} />
              <div>
                <strong>Find Your Next Home</strong>
                <p>Verified rentals across India</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* PROPERTY CATEGORIES */}

      <section className="category-section">
        <div className="container">

          <div className="section-heading">
            <span>EXPLORE PROPERTY TYPES</span>
            <h2>Find the Right Property</h2>
            <p>
              Browse different types of rental homes.
            </p>
          </div>

          <div className="category-grid">

            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <div className="category-card" key={category.title}>
                  <div className="category-icon">
                    <Icon size={28} />
                  </div>

                  <h3>{category.title}</h3>

                  <p>{category.description}</p>

                  <button
                    type="button"
                    className="category-link"
                    onClick={() => {
                      const params = new URLSearchParams({
                        propertyType: category.propertyType,
                      });
                      navigate(`/properties?${params.toString()}`);
                    }}
                  >
                    Explore Properties
                    <ArrowRight size={16} />
                  </button>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}

      <section className="benefits-section">
        <div className="container">

          <div className="section-heading">
            <span>WHY RENTNEST</span>
            <h2>A Simpler Way to Find Your Home</h2>
            <p>
              We make searching for rental properties easier.
            </p>
          </div>

          <div className="benefits-grid">

            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div className="benefit-card" key={benefit.title}>
                  <div className="benefit-icon">
                    <Icon size={27} />
                  </div>

                  <h3>{benefit.title}</h3>

                  <p>{benefit.description}</p>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* OWNER CALL TO ACTION */}

      <section className="owner-cta-section">
        <div className="container owner-cta">

          <div>
            <span>PROPERTY OWNERS</span>

            <h2>Have a Property to Rent?</h2>

            <p>
              List your property on RentNest and connect
              with people looking for a rental home.
            </p>
          </div>

          <button
            className="btn btn-primary"
            onClick={() =>
              navigate("/owner/add-property")
            }
          >
            List Your Property
            <ArrowRight size={18} />
          </button>

        </div>
      </section>

      <RecentlyViewed />
    </main>
  );
}

export default Home;
