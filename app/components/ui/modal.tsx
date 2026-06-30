import { X } from "lucide-react";
import { Link } from "react-router";

interface ModalProps {
  children: React.ReactNode;
  title: string;
}

const Modal = ({ children, title }: ModalProps) => {
  return (
    <div className="fixed inset-0 z-overlay flex flex-col items-center justify-center overflow-y-auto px-5 py-5">
      <Link
        to={{
          pathname: "../",
        }}
        className="modal-overlay"
        aria-hidden="true"
      />
      <div className="modal-container">
        <Link
          to={{
            pathname: "../",
          }}
          className="modal-close-button"
        >
          <X size={20} />
        </Link>
        <div className="text-xl mb-4">
          {title}
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
