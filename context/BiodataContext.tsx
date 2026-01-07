import { createContext, useState, ReactNode } from 'react';

type BiodataType = {
  nama: string;
  nim: string;
  prodi: string;
  alamat: string;
  isActive: boolean;
  agree: boolean;
};

type BiodataContextType = {
  biodata: BiodataType;
  setBiodata: (data: BiodataType) => void;
};

const defaultBiodata: BiodataType = {
  nama: '',
  nim: '',
  prodi: '',
  alamat: '',
  isActive: false,
  agree: false,
};

export const BiodataContext = createContext<BiodataContextType>({
  biodata: defaultBiodata,
  setBiodata: () => {},
});

export function BiodataProvider({ children }: { children: ReactNode }) {
  const [biodata, setBiodata] = useState<BiodataType>(defaultBiodata);

  return (
    <BiodataContext.Provider value={{ biodata, setBiodata }}>
      {children}
    </BiodataContext.Provider>
  );
}