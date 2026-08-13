import React from "react";
import Button from "./Button";

export default function EmptyState({ icon, title, description, actionLabel, actionTo }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 text-center animate-fade-in">
      <div className="p-6 bg-brand-50 rounded-full text-brand-500 mb-6 text-5xl">
        {icon}
      </div>
      <h2 className="text-2xl font-black text-gray-900 mb-2">{title}</h2>
      <p className="text-gray-500 text-sm max-w-sm mb-8 leading-relaxed">{description}</p>
      {actionLabel && actionTo && (
        <Button to={actionTo} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
