export default function WhatsAppButton() {
  const phoneNumber = "573000000000";
  const message = encodeURIComponent(
    "Hola Latinoamericanos, me gustaría recibir información sobre sus platos y servicios."
  );
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chatear por WhatsApp con Latinoamericanos"
      title="Chatear por WhatsApp"
      className="fixed bottom-6 right-6 z-40 flex items-center justify-center w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl transition-transform hover:scale-105"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-7 h-7"
        aria-hidden="true"
      >
        <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.297-1.391c1.469.797 3.109 1.219 4.734 1.219h.016c5.5 0 9.953-4.453 9.953-9.969s-4.453-9.984-9.969-9.984zm5.828 14.156c-.25.703-1.438 1.344-1.984 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.328-5.141-4.531-.156-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375.203 0 .406 0 .578.016.188.016.438-.063.688.516.25.594.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.281.5-.141.172-.297.391-.422.516-.141.141-.281.297-.125.578.156.281.703 1.156 1.5 1.875 1.031.922 1.906 1.203 2.188 1.344.281.141.438.109.594-.063.156-.172.688-.797.875-1.078.188-.281.375-.234.625-.141.25.094 1.594.75 1.859.891.266.141.453.203.516.313.063.109.063.641-.188 1.344z" />
      </svg>
    </a>
  );
}