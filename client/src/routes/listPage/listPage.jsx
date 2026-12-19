import { useEffect, useState } from "react";
import "./listPage.scss";
import Filter from "../../component/filter/filter";
import Card from "../../component/card/card";
import Map from "../../component/map/map";
import { Await, useLoaderData } from "react-router-dom";
import { Suspense } from "react";
import Toggle from "../../component/toggle/Toggle";

function ListPage() {
  const data = useLoaderData();
  const [isMapView, setIsMapView] = useState(false);
  const [isLargeScreen, setIsLargeScreen] = useState(window.innerWidth >= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsLargeScreen(window.innerWidth >= 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="listPage">
      {/* Filter Bar */}
      <div className="filterBar">
        <Filter />
      </div>

      {/* Content Area */}
      <div className="contentArea">
        {/* List Container */}
        <div
          className={`listContainer ${
            !isLargeScreen && isMapView ? "hidden" : ""
          }`}
        >
          <div className="wrapper">
            <Suspense fallback={<p role="status">Loading properties…</p>}>
              <Await
                resolve={data.postResponse}
                errorElement={<p role="alert">Unable to load properties. Refresh the page to retry.</p>}
              >
                {(postResponse) =>
                  postResponse.data.length === 0 ? <p role="status">No properties match your filters.</p> : postResponse.data.map((post) => (
                    <Card
                      key={post.id}
                      item={post}
                    />
                  ))
                }
              </Await>
            </Suspense>
          </div>
        </div>

        {/* Map Container */}
        <div
          className={`mapContainer ${
            isLargeScreen || isMapView ? "visible" : ""
          }`}
        >
          <Suspense fallback={<p>Loading map...</p>}>
            <Await
              resolve={data.postResponse}
              errorElement={<p role="alert">Unable to load map data. Refresh the page to retry.</p>}
            >
              {(postResponse) => (
                <Map items={postResponse.data} isMapView={isMapView} />
              )}
            </Await>
          </Suspense>
        </div>
      </div>

      {/* Toggle Button */}
      <div className="mapListToggle">
        <Toggle
          activeView={isMapView ? "Map" : "List"}
          setActiveView={(view) => setIsMapView(view === "Map")}
          options={["List", "Map"]}
        />
      </div>
    </div>
  );
}

export default ListPage;
