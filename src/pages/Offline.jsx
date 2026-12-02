import offline from "../assets/images (1).jpeg";
export const Offline = () => {
  return (
    <div className="page-content text-center">
      <h1 className="page-title">You’re offline</h1>
      <div className="flex justify-center">
        <img src={offline} alt="" className="surface max-w-full" />
      </div>
    </div>
  );
};
