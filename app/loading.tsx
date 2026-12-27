export default function Loading() {
    return (
        <div className="container-page py-10" aria-busy="true" aria-label="Memuat halaman">
            <div className="skeleton h-8 w-2/3 max-w-md rounded-btn" />
            <div className="skeleton mt-4 h-5 w-1/2 max-w-sm rounded-btn" />
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                    <div key={index}>
                        <div className="skeleton aspect-[4/5] w-full rounded-card" />
                        <div className="skeleton mt-3 h-5 w-3/4 rounded-btn" />
                        <div className="skeleton mt-2 h-5 w-1/2 rounded-btn" />
                    </div>
                ))}
            </div>
        </div>
    );
}
