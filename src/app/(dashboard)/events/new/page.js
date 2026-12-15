import AddEventForm from "@/features/events/components/addEvent/AddEventForm";

export default function CreateEventPage() {
  return (
    <main className="min-h-screen w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10 2xl:px-12">
      <div className="mx-auto w-full max-w-[1600px]">
        <AddEventForm />
      </div>
    </main>
  );
}
