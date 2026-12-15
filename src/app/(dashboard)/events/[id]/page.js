import EventDetails from "@/features/events/components/details/EventDetails";

export default async function EventDetailsPage({ params }) {
  const { id } = await params;

  return (
    <main className="min-h-screen w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <EventDetails id={id} />
    </main>
  );
}
