import "./Header.css";

// شريط الإهداء أعلى الموقع
const Header = () => (
  <div className="dedication">
    <div className="container dedication-inner">
      <span aria-hidden="true">🌿</span>
      <p>
        صدقة جارية لروح المغفور له بإذن الله <strong>الأستاذ عبد المقصود محمد رشاد</strong> و<strong>موتى المسلمين أجمعين</strong>،
        نسأل الله أن يجعلها في ميزان حسناتهم <span aria-hidden="true">🤲</span>
      </p>
    </div>
  </div>
);

export default Header;
