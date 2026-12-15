import AddEventForm from "@/features/events/components/addEvent/AddEventForm";

export default async function EditEventPage({ params }) {
  const { id } = await params;

  return (
    <main className="min-h-screen w-full min-w-0 px-3 py-6 sm:px-5 sm:py-8 md:px-6 lg:px-8">
      <AddEventForm eventId={id} />
    </main>
  );
}
