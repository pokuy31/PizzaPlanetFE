"use client";

export function CustomerForm({
  name,
  address,
  contactNumber,
  onName,
  onAddress,
  onContactNumber,
}: {
  name: string;
  address: string;
  contactNumber: string;
  onName: (v: string) => void;
  onAddress: (v: string) => void;
  onContactNumber: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="font-medium">Your details</div>
      <div className="space-y-2">
        <input
          value={name}
          onChange={(e) => onName(e.target.value)}
          placeholder="Full name"
          maxLength={255}
          required
          className="w-full rounded-md border px-3 py-2"
        />
        <input
          value={address}
          onChange={(e) => onAddress(e.target.value)}
          placeholder="Address"
          maxLength={255}
          required
          className="w-full rounded-md border px-3 py-2"
        />
        <input
          value={contactNumber}
          onChange={(e) => onContactNumber(e.target.value)}
          placeholder="Contact number"
          type="tel"
          maxLength={255}
          required
          className="w-full rounded-md border px-3 py-2"
        />
      </div>
    </div>
  );
}

export default CustomerForm;

