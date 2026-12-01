"use client";

import React, { useState, useMemo } from "react";
import { Hotel } from "@/types/hotel";
import { HotelCard } from "./HotelCard";
import styles from "./HotelList.module.css";
import { MapPin, SlidersHorizontal, Sparkles } from "lucide-react";
import { formatINR } from "@/lib/utils";

interface HotelListProps {
  initialHotels: Hotel[];
}

export function HotelList({ initialHotels }: HotelListProps) {
  const [locationFilter, setLocationFilter] = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"recommended" | "priceLow" | "priceHigh" | "ratingHigh">("recommended");
  const [maxPrice, setMaxPrice] = useState<number>(() => {
    if (initialHotels.length === 0) return 50000;
    return Math.max(...initialHotels.map((h) => h.price));
  });

  // Determine the absolute max price for the slider range
  const absoluteMax = useMemo(() => {
    if (initialHotels.length === 0) return 10000;
    return (
      Math.ceil(Math.max(...initialHotels.map((h) => h.price)) / 1000) * 1000
    );
  }, [initialHotels]);

  const filteredHotels = useMemo(() => {
    const result = initialHotels.filter((hotel) => {
      const matchesLocation = hotel.location
        .toLowerCase()
        .includes(locationFilter.toLowerCase());
      const matchesPrice = hotel.price <= maxPrice;
      const matchesFeatured = featuredOnly ? Boolean(hotel.isFeatured) : true;
      return matchesLocation && matchesPrice && matchesFeatured;
    });

    if (sortBy === "priceLow") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "priceHigh") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "ratingHigh") {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else {
      result.sort((a, b) => {
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        return (b.rating || 0) - (a.rating || 0);
      });
    }

    return result;
  }, [initialHotels, locationFilter, maxPrice, featuredOnly, sortBy]);

  const [filtersOpen, setFiltersOpen] = useState(false);

  const resetFilters = () => {
    setLocationFilter("");
    setMaxPrice(absoluteMax);
    setFeaturedOnly(false);
    setSortBy("recommended");
  };

  return (
    <div className={styles.container}>
      {/* Sidebar Filters */}
      <aside className={styles.sidebar} data-open={filtersOpen}>
        <button
          type="button"
          className={styles.filterToggle}
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          aria-controls="hotel-filters"
        >
          {filtersOpen ? "Hide filters" : "Filter & sort hotels"}
        </button>
        <div id="hotel-filters" className={styles.filterBody}>
        <div className={styles.filterHeader}>
          <div>
            <h3 className={styles.filterTitle}>Smart Filters</h3>
            <p className={styles.filterSubtitle}>Find your perfect stay faster</p>
          </div>
          <button
            onClick={resetFilters}
            className={styles.clearButton}
          >
            Clear All
          </button>
        </div>

        <div className={styles.filterGroup}>
          <label htmlFor="hotel-location">Location</label>
          <div className={styles.iconInputWrap}>
            <MapPin
              size={16}
              className={styles.inputIcon}
            />
            <input
              type="text"
              id="hotel-location"
              placeholder="e.g. Nainital"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className={styles.inputWithIcon}
            />
          </div>
        </div>

        <div className={styles.filterGroup}>
          <label htmlFor="hotel-max-price">Max price per night</label>
          <div className={styles.priceValue}>
            Up to {formatINR(maxPrice)}
          </div>
          <input
            id="hotel-max-price"
            type="range"
            min={0}
            max={absoluteMax}
            step={100}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className={`${styles.priceRange} mt-2`}
          />
        </div>

        <div className={styles.filterGroup}>
          <label htmlFor="hotel-sort">Sort by</label>
          <select
            id="hotel-sort"
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | "recommended"
                  | "priceLow"
                  | "priceHigh"
                  | "ratingHigh",
              )
            }
            className={styles.select}
          >
            <option value="recommended">Recommended</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="priceHigh">Price: High to Low</option>
            <option value="ratingHigh">Top Rated</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <button
            type="button"
            onClick={() => setFeaturedOnly((prev) => !prev)}
            className={`${styles.toggleChip} ${featuredOnly ? styles.toggleChipActive : ""}`}
          >
            <Sparkles size={14} /> Featured Hotels Only
          </button>
        </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={styles.mainContent}>
        <div className={styles.resultBar}>
          <p className={styles.resultText}>
            Showing <strong>{filteredHotels.length}</strong> properties
          </p>
          <div className={styles.resultHint}>
            <SlidersHorizontal size={14} /> Live filtering enabled
          </div>
        </div>

        {/* Grid */}
        <div className={styles.grid}>
          {filteredHotels.map((hotel) => (
            <HotelCard key={hotel.id} {...hotel} />
          ))}
        </div>

        {/* No Results State */}
        {filteredHotels.length === 0 && (
          <div className={styles.noResults}>
            <h3 className="text-xl font-medium">
              No hotels match your filters.
            </h3>
            <p className="mt-2 text-gray-400">
              Try adjusting your search criteria.
            </p>
            <button
              onClick={resetFilters}
              className={`${styles.resetBtn} mt-4`}
            >
              Reset Filters
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
