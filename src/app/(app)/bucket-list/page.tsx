import { BucketListPage } from "@/components/BucketListPage";

export default function BucketListRoute() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Bucket List</h1>
      <p className="text-base-content/70 mb-6">
        Artists and shows you want to see — upcoming plans or dream concerts.
      </p>
      <BucketListPage />
    </div>
  );
}
