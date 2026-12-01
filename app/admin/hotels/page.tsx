// 'use client';

// import React from "react";
// import Link from "next/link";
// // import { getAllHotels } from "@/app/actions/hotel-actions";
// import { Plus, Edit, MapPin, Star, Eye, EyeOff } from "lucide-react";
// import styles from "./admin-hotels.module.css";
// import DeleteHotelButton from "@/components/admin/hotels/DeleteHotelButton";
// import { Hotel } from "@/types/hotel";
// import { useState } from "react";
// import { getActiveHotels } from "@/lib/frontend-services/hotels.services"

// // export const revalidate = 0;

// export default function AdminHotelsPage() {
//   const [hotels, setHotels] = useState<Hotel[]>([]);
//   const [page, setPage] = useState(1);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const LIMIT = 10;

//   React.useEffect(() => {
//     let mounted = true;
//     const fetchHotels = async () => {
//       setLoading(true);
//       try {
//         const activeHotels = await getActiveHotels(LIMIT, page);
//         if (!mounted) return;
//         setHotels(Array.isArray(activeHotels) ? activeHotels : []);
//       } catch (err) {
//         if (!mounted) return;
//         setError("Failed to fetch hotels");
//       } finally {
//         if (!mounted) return;
//         setLoading(false);
//       }
//     };

//     fetchHotels();
//     return () => {
//       mounted = false;
//     };
//   }, [page]);

//   return (
//     <div className="p-6">
//       <header className={styles.header}>
//         <h1 className={styles.title}>Hotels & Resorts</h1>
//         <Link href="/admin/hotels/create" className={styles.createButton}>
//           <Plus size={20} />
//           Add New Hotel
//         </Link>
//       </header>

//       <div className={styles.controls}>
//         <input
//           type="text"
//           placeholder="Search hotels..."
//           className={styles.search}
//         />
//       </div>

//       <div className={styles.tableContainer}>
//         <table className={styles.table}>
//           <thead>
//             <tr>
//               <th>Hotel Name</th>
//               <th>Location</th>
//               <th>Contact</th>
//               <th>Price / Night</th>
//               <th>Status</th>
//               <th>Last Updated</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {hotels.map((hotel: Hotel) => (
//               <tr key={hotel.id}>
//                 <td>
//                   <div className={styles.hotelName}>
//                     {hotel.name}
//                     {hotel.isFeatured && (
//                       <span className={styles.featuredBadge}>
//                         <Star size={12} fill="currentColor" /> Featured
//                       </span>
//                     )}
//                   </div>
//                 </td>
//                 <td>
//                   <div className="flex items-center gap-1 text-gray-500">
//                     <MapPin size={14} />
//                     {hotel.location}
//                   </div>
//                 </td>
//                 <td>{hotel.contactNumber}</td>
//                 <td>
//                   <span className="font-semibold text-gray-900">
//                     ₹{hotel.price}
//                   </span>
//                 </td>
//                 <td>
//                   <span
//                     className={`${styles.statusBadge} ${
//                       hotel.status === "active"
//                         ? styles.statusActive
//                         : styles.statusInactive
//                     }`}
//                   >
//                     {hotel.status === "active" ? (
//                       <>
//                         <Eye size={12} /> Active
//                       </>
//                     ) : (
//                       <>
//                         <EyeOff size={12} /> Inactive
//                       </>
//                     )}
//                   </span>
//                 </td>
//                 <td>{new Date(hotel.updatedAt).toLocaleDateString()}</td>
//                 <td>
//                   <div className={styles.actions}>
//                     <Link
//                       href={`/admin/hotels/${hotel.id}`}
//                       className={styles.actionBtn}
//                     >
//                       <Edit size={18} />
//                     </Link>
//                     <DeleteHotelButton id={hotel.id} hotelName={hotel.name} />
//                   </div>
//                 </td>
//               </tr>
//             ))}
//             {hotels.length === 0 && (
//               <tr>
//                 <td colSpan={7} className="text-center py-8 text-gray-500">
//                   No hotels found. Click &quot;Add New Hotel&quot; to get started.
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination controls */}
//       <div className="flex items-center justify-between mt-4">
//         <div className="text-sm text-gray-600">
//           Showing page {page}
//         </div>
//         <div className="flex items-center gap-2">
//           <button
//             className="px-3 py-1 bg-white border rounded disabled:opacity-50"
//             onClick={() => setPage((p) => Math.max(1, p - 1))}
//             disabled={page === 1 || loading}
//           >
//             Previous
//           </button>
//           <button
//             className="px-3 py-1 bg-white border rounded disabled:opacity-50"
//             onClick={() => setPage((p) => p + 1)}
//             disabled={loading || hotels.length < LIMIT}
//           >
//             Next
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

'use client';

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit, MapPin, Star, Eye, EyeOff, Loader2 } from "lucide-react";
import styles from "./admin-hotels.module.css";
import DeleteHotelButton from "@/components/admin/hotels/DeleteHotelButton";
import { Hotel } from "@/types/hotel";
import { getActiveHotels } from "@/lib/frontend-services/hotels.services";

const LIMIT = 10;

export default function AdminHotelsPage() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchHotels = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getActiveHotels(LIMIT, page);
        if (!mounted) return;
        setHotels(Array.isArray(data) ? data : []);
      } catch {
        if (!mounted) return;
        setError("Failed to fetch hotels");
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    };

    fetchHotels();
    return () => {
      mounted = false;
    };
  }, [page]);

  const renderPagination = () => {
    const pages = [page - 1, page, page + 1].filter((p) => p > 0);

    return (
      <div className={styles.pagination}>
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1 || loading}
          className={styles.pageBtn}
        >
          Previous
        </button>

        {pages.map((p) => (
          <button
            key={p}
            onClick={() => setPage(p)}
            className={`${styles.pageNumber} ${p === page ? styles.activePage : ""}`}
          >
            {p}
          </button>
        ))}

        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={loading || hotels.length < LIMIT}
          className={styles.pageBtn}
        >
          Next
        </button>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Hotels & Resorts</h1>
          <p className={styles.subtitle}>Manage your listed properties</p>
        </div>

        <Link href="/admin/hotels/create" className={styles.createBtn}>
          <Plus size={18} /> Add Hotel
        </Link>
      </div>

      <div className={styles.searchBox}>
        <input
          type="text"
          placeholder="Search hotels..."
          className={styles.searchInput}
        />
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Hotel</th>
              <th>Location</th>
              <th>Contact</th>
              <th>Price</th>
              <th>Status</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className={styles.loaderCell}>
                  <Loader2 className={styles.loader} />
                </td>
              </tr>
            ) : hotels.length === 0 ? (
              <tr>
                <td colSpan={7} className={styles.emptyCell}>
                  No hotels found
                </td>
              </tr>
            ) : (
              hotels.map((hotel) => (
                <tr key={hotel.id} className={styles.row}>
                  <td>
                    <div className={styles.hotelNameWrap}>
                      <span className={styles.hotelName}>{hotel.name}</span>
                      {hotel.isFeatured && (
                        <span className={styles.featuredBadge}>
                          <Star size={12} fill="currentColor" /> Featured
                        </span>
                      )}
                    </div>
                  </td>

                  <td className={styles.location}>
                    <MapPin size={14} /> {hotel.location}
                  </td>

                  <td>{hotel.contactNumber}</td>

                  <td className={styles.price}>₹{hotel.price}</td>

                  <td>
                    <span
                      className={`${styles.statusBadge} ${
                        hotel.status === "active"
                          ? styles.active
                          : styles.inactive
                      }`}
                    >
                      {hotel.status === "active" ? (
                        <>
                          <Eye size={12} /> Active
                        </>
                      ) : (
                        <>
                          <EyeOff size={12} /> Inactive
                        </>
                      )}
                    </span>
                  </td>

                  <td>
                    {new Date(hotel.updatedAt).toLocaleDateString()}
                  </td>

                  <td>
                    <div className={styles.actions}>
                      <Link
                        href={`/admin/hotels/${hotel.id}`}
                        className={styles.actionBtn}
                      >
                        <Edit size={16} />
                      </Link>

                      <DeleteHotelButton
                        id={hotel.id}
                        hotelName={hotel.name}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.footer}>
        <p className={styles.pageText}>Page {page}</p>
        {renderPagination()}
      </div>

      {error && <div className={styles.error}>{error}</div>}
    </div>
  );
}
