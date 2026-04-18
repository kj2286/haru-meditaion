import { teachers } from "@/lib/data";

export function TeachersSection() {
  return (
    <section className="w-full flex flex-col gap-[20px]">
      <div className="flex items-center justify-between h-[20px] w-[335px]">
        <h2 className="text-[18px] font-semibold text-white leading-[24px]">
          하루티쳐
        </h2>
        <button className="text-[13px] text-white opacity-50 leading-[20px]">
          더보기
        </button>
      </div>

      <div className="flex gap-[8px] items-center w-[335px]">
        {teachers.map((teacher) => (
          <div
            key={teacher.id}
            className="flex flex-col items-center gap-[6px] w-[78px]"
          >
            <div className="relative w-[78px] h-[95px] overflow-hidden bg-[#232740]"
              style={{
                borderTopLeftRadius: "39px",
                borderTopRightRadius: "39px",
              }}
            >
              <img
                src={teacher.image}
                alt={teacher.name}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-[14px] text-white text-center leading-[24px]">
              {teacher.name}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
