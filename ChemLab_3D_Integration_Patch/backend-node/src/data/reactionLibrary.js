/**
 * Common chemical reactions for Alchemist
 * These provide instant results without AI calls
 */

const REACTION_DB = [
    {
        reactants: [
            ["acetic acid", "acid acetic", "ch3cooh", "giấm"],
            ["ethanol", "c2h5oh", "alcohol etylic"]
        ],
        resultName: "Ethyl acetate (Ester) và Nước",
        equation: "CH3COOH + C2H5OH <-> CH3COOC2H5 + H2O (xt: H2SO4 đặc, t°)",
        phenomenon: "Phản ứng tỏa mùi thơm dễ chịu của trái cây (mùi của ester sinh ra). Chất lỏng phân lớp do ester nhẹ hơn và ít tan trong nước.",
        explanation: "Phản ứng Ester hóa (thuận nghịch) tạo ra ester từ carboxylic acid và alcohol dưới xúc tác acid đặc đun nóng.",
        safety: "Cần H2SO4 đặc làm xúc tác và hút nước.",
        type: "Phản ứng Ester hóa",
        emoji: "🍎",
        color: "#fffadd",
        dangerous: false
    },
    {
        reactants: [
            ["ethyl acetate", "ester", "ch3cooc2h5"],
            ["sodium hydroxide", "naoh", "xút"]
        ],
        resultName: "Sodium acetate và Ethanol",
        equation: "CH3COOC2H5 + NaOH -> CH3COONa + C2H5OH (t°)",
        phenomenon: "Ban đầu chất lỏng phân lớp (ester không tan), sau khi đun nóng với NaOH thỉ chất lỏng trở nên đồng nhất.",
        explanation: "Phản ứng xà phòng hóa ester, cắt liên kết ester tạo thành muối sodium và alcohol mởi. Đây là phản ứng một chiều.",
        safety: "NaOH có tính ăn mòn rát da, cần đun nóng nhẹ.",
        type: "Phản ứng xà phòng hóa (Thủy phân môi trường kiềm)",
        emoji: "🧼",
        color: "#ffffff",
        dangerous: false
    },
    {
        reactants: [
            ["ethylene", "c2h4", "ethene"],
            ["br2", "bromine", "nước brom"]
        ],
        resultName: "1,2-dibromoethane",
        equation: "CH2=CH2 + Br2 -> CH2Br-CH2Br",
        phenomenon: "Dung dịch nước Brom (màu nâu đỏ/da cam) bị mất màu nhanh chóng.",
        explanation: "Đây là phản ứng cộng đặc trưng của các alkene (có liên kết đôi C=C) làm phá vỡ liên kết pi, cộng Brom vào.",
        safety: "Bromine là hóa chất cực kỳ độc và có tính ăn mòn cao.",
        type: "Phản ứng cộng",
        emoji: "💧",
        color: "#ffffff",
        dangerous: false
    },
    {
        reactants: [
            ["phenol", "c6h5oh"],
            ["br2", "bromine", "nước brom"]
        ],
        resultName: "2,4,6-tribromophenol và HBr",
        equation: "C6H5OH + 3Br2(dd) -> C6H2Br3OH ↓ + 3HBr",
        phenomenon: "Dung dịch Brom mất màu và xuất hiện kết tủa màu trắng phân tán trong dung dịch.",
        explanation: "Phản ứng thế vào vòng thơm của phenol xảy ra rất dễ dàng tạo kết tủa trắng, dùng để nhận biết phenol.",
        safety: "Cần hút khí cẩn thận, sản phẩm có mùi hắc.",
        type: "Phản ứng thế",
        emoji: "⚪️",
        color: "#ffffff",
        dangerous: false
    },
    {
        reactants: [
            ["methanal", "hcho", "formol", "formaldehyde"],
            ["agno3", "silver nitrate", "bạc nitrate"]
        ],
        resultName: "Silver (Silver) bám trên ống nghiệm",
        equation: "HCHO + 4AgNO3 + 6NH3 + 2H2O -> (NH4)2CO3 + 4Ag ↓ + 4NH4NO3",
        phenomenon: "Có lớp kết tủa kim loại sáng bóng (như gương) bám vào thành ống nghiệm.",
        explanation: "Đó là phản ứng tráng bạc. Methanal bị oxi hóa thành muối amoni, còn Ag+ bị khử thành bạc kim loại.",
        safety: "Dùng AgNO3 đắt tiền, tránh đổ ra tay gây đen da.",
        type: "Phản ứng oxi hóa khử",
        emoji: "🪞",
        color: "#c0c0c0",
        dangerous: false
    },
    {
        reactants: [
            ["glucose", "c6h12o6"],
            ["agno3", "silver nitrate", "bạc nitrate"]
        ],
        resultName: "Silver (Silver)",
        equation: "CH2OH[CHOH]4CHO + 2[Ag(NH3)2]OH -> CH2OH[CHOH]4COONH4 + 2Ag ↓ + 3NH3 + H2O",
        phenomenon: "Xuất hiện lớp hóa bạc sáng như gương bám trên thành ống nghiệm sau khi đun nóng nhẹ.",
        explanation: "Glucose có nhóm -CHO nên có khả năng tham gia phản ứng tráng gương tương tự cấu trúc aldehyde.",
        safety: "Cần đun nóng nhẹ (ngâm nước nóng).",
        type: "Phản ứng oxi hóa khử",
        emoji: "🪞",
        color: "#c0c0c0",
        dangerous: false
    },
    {
        reactants: [
            ["AgNO3", "bạc nitrate"],
            ["NaCl", "natri chloride"]
        ],
        resultName: "Silver chloride và Sodium nitrate",
        equation: "AgNO3 + NaCl -> AgCl ↓ + NaNO3",
        phenomenon: "Xuất hiện kết tủa trắng (AgCl) ngay lập tức trong dung dịch. Kết tủa này không tan trong acid mạnh.",
        explanation: "Đây là phản ứng trao đổi ion tạo ra chất kết tủa trắng bạc chloride.",
        safety: "AgNO3 có thể gây vết đen trên da, cần cẩn thận.",
        type: "Phản ứng trao đổi",
        emoji: "⚪️",
        color: "#ffffff",
        dangerous: false
    },
    {
        reactants: [
            ["HCl", "acid hydrochloric"],
            ["NaOH", "natri hydroxide", "xút"]
        ],
        resultName: "Sodium chloride và Nước",
        equation: "HCl + NaOH -> NaCl + H2O",
        phenomenon: "Phản ứng tỏa nhiệt, không có hiện tượng màu sắc rõ rệt nếu không dùng chất chỉ thị.",
        explanation: "Phản ứng trung hòa giữa acid mạnh và bazơ mạnh tạo ra muối và nước.",
        safety: "Cả HCl và NaOH đều ăn mòn mạnh, cần đeo găng tay.",
        type: "Phản ứng trung hòa",
        emoji: "💧",
        color: "#f8f9fa",
        dangerous: false
    },
    {
        reactants: [
            ["H2SO4", "acid sulfuric"],
            ["BaCl2", "bari chloride"]
        ],
        resultName: "Barium sulfate và Acid hydrochloric",
        equation: "H2SO4 + BaCl2 -> BaSO4 ↓ + 2HCl",
        phenomenon: "Xuất hiện kết tủa trắng dạng keo (BaSO4), không tan trong acid.",
        explanation: "Phản ứng trao đổi tạo kết tủa trắng đặc trưng của ion Barium và ion Sulfate.",
        safety: "H2SO4 đậm đặc rất nguy hiểm.",
        type: "Phản ứng trao đổi",
        emoji: "⚪️",
        color: "#ffffff",
        dangerous: false
    },
    {
        reactants: [["FeS", "iron(II) sulfide", "sắt(ii) sunfua", "sắt sunfua"], ["HCl", "acid hydrochloric"]],
        resultName: "Iron(II) chloride và Hydrogen sulfide",
        equation: "FeS + 2HCl -> FeCl2 + H2S ↑",
        phenomenon: "FeS đen giảm dần, dung dịch FeCl2 lục nhạt, có khí H2S không màu.",
        explanation: "Phản ứng acid với sulfide; mô hình học tập dùng shrinking-core và hiệu chỉnh lượng khí thu được.",
        safety: "H2S rất độc; không dùng mô phỏng làm hướng dẫn thực nghiệm.",
        type: "Phản ứng trao đổi", emoji: "⚠️", color: "#9ec7aa", dangerous: true,
        simulation: { id: "fes", model: "shrinking-core", parameters: { mass: 1.76, volume: 0.1, concentration: 1, diameter: 2, k: 0.005, order: 1, efficiency: 0.86, dissolved: 125, gasCondition: "ambient" }, illustrative: true }
    },
    {
        reactants: [
            ["Fe", "sắt"],
            ["HCl", "acid hydrochloric"]
        ],
        resultName: "Iron(II) chloride và khí Hydrogen",
        equation: "Fe + 2HCl -> FeCl2 + H2 ↑",
        phenomenon: "Iron tan dần, có bọt khí không màu thoát ra (H2), dung dịch chuyển sang màu xanh nhạt.",
        explanation: "Iron thế chỗ Hydrogen trong acid tạo ra muối và giải phóng khí hidro.",
        safety: "Khí Hydrogen dễ cháy, tránh xa lửa.",
        type: "Phản ứng thế",
        emoji: "💨",
        color: "#e1ffeb",
        dangerous: true
    },
    {
        reactants: [
            ["NaOH", "natri hydroxide", "xút"],
            ["CuSO4", "đồng sulfate"]
        ],
        resultName: "Copper(II) hydroxide và Sodium sulfate",
        equation: "2NaOH + CuSO4 -> Cu(OH)2 ↓ + Na2SO4",
        phenomenon: "Xuất hiện kết tủa xanh lơ (xanh đặc trưng của đồng(II) hydroxide).",
        explanation: "Phản ứng trao đổi tạo kết tủa xanh của đồng.",
        safety: "CuSO4 có độc tính, không để dính vào mắt.",
        type: "Phản ứng trao đổi",
        emoji: "💙",
        color: "#007bff",
        dangerous: false
    },
    {
        reactants: [
            ["CaCO3", "đá vôi"],
            ["HCl", "acid hydrochloric"]
        ],
        resultName: "Calcium chloride, Nước và Khí Carbonic",
        equation: "CaCO3 + 2HCl -> CaCl2 + H2O + CO2 ↑",
        phenomenon: "Chất rắn tan dần và có hiện tượng sủi bọt khí mạnh (CO2).",
        explanation: "Acid mạnh đẩy acid yếu hơn ra khỏi muối.",
        safety: "Tránh hít trực tiếp nồng độ CO2 cao.",
        type: "Phản ứng trao đổi",
        emoji: "💨",
        color: "#f8f9fa",
        dangerous: false,
        simulation: { id: "caco3", model: "surface-arrhenius", parameters: { mass: 2, volume: 0.1, concentration: 1, diameter: 2, temperature: 25, k: 0.005, activationEnergy: 35000 }, illustrative: true }
    }
];

const lookupReaction = (element1, element2) => {
    if (!element1 || !element2) return { found: false };

    const normalize = (name) => {
        return name.toLowerCase()
            .replace(/dung dịch/g, '')
            .replace(/ dung dich/g, '')
            .replace(/[0-9.]+[m|n]/g, '') // Remove concentrations
            .replace(/\s/g, '')
            .trim();
    };

    const n1 = normalize(element1);
    const n2 = normalize(element2);
    
    const reaction = REACTION_DB.find(r => {
        // r.reactants is now [[syn1, syn2], [syn3, syn4]]
        if (!Array.isArray(r.reactants[0])) {
            return false;
        }

        // Check if n1 matches reactant A and n2 matches reactant B
        const n1_matches_A = r.reactants[0].some(s => n1.includes(s.toLowerCase().replace(/\s/g, '')));
        const n2_matches_B = r.reactants[1].some(s => n2.includes(s.toLowerCase().replace(/\s/g, '')));

        // Check if n1 matches reactant B and n2 matches reactant A
        const n1_matches_B = r.reactants[1].some(s => n1.includes(s.toLowerCase().replace(/\s/g, '')));
        const n2_matches_A = r.reactants[0].some(s => n2.includes(s.toLowerCase().replace(/\s/g, '')));

        return (n1_matches_A && n2_matches_B) || (n1_matches_B && n2_matches_A);
    });
    
    return reaction ? { found: true, data: reaction } : { found: false };
};

const detectReactionInText = (text) => {
    if (!text) return null;
    const lowerText = text.toLowerCase().replace(/\s/g, '');
    
    for (const r of REACTION_DB) {
        if (!Array.isArray(r.reactants[0])) continue;

        const matchesA = r.reactants[0].some(s => lowerText.includes(s.toLowerCase().replace(/\s/g, '')));
        const matchesB = r.reactants[1].some(s => lowerText.includes(s.toLowerCase().replace(/\s/g, '')));
        
        if (matchesA && matchesB) {
             return r;
        }
    }
    return null;
};

module.exports = { lookupReaction, detectReactionInText };
